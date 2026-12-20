export const STORAGE_KEY = 'p6_eng_town_interview_v2';

export const FURNITURE_CATALOG = [
  { id: 'rug', name: '森系綠葉圓地毯', icon: '🌸', defaultUnlocked: true, defaultX: 0.4, defaultZ: 0.4, desc: '鋪在房間中央的柔軟編織圓地毯' },
  { id: 'plant', name: '龜背竹大盆栽', icon: '🌿', defaultUnlocked: true, defaultX: 4.8, defaultZ: -3.9, desc: '充滿生機的動森風闊葉植物' },
  { id: 'sofa', name: '奶油暖色雙人梳化', icon: '🛋️', defaultUnlocked: false, defaultX: 0.8, defaultZ: -3.8, desc: '鬆軟舒適的暖黃色布藝梳化' },
  { id: 'bookshelf', name: '面試金句百寶書架', icon: '📚', defaultUnlocked: false, defaultX: -5.4, defaultZ: -1.6, desc: '點擊可隨機彈出本週升中面試黃金貼士！' },
  { id: 'table', name: '原木茶几與抹茶套裝', icon: '🍵', defaultUnlocked: false, defaultX: 0.8, defaultZ: -0.8, desc: '點擊飲一杯熱茶放鬆心情 (+30 💰)' },
  { id: 'lamp', name: '暖光蘑菇落地燈', icon: '💡', defaultUnlocked: false, defaultX: -4.8, defaultZ: -3.9, desc: '點擊可開關室內溫馨暖光燈' },
  { id: 'bed', name: '北歐木框格子床', icon: '🛏️', defaultUnlocked: false, defaultX: -4.4, defaultZ: 2.2, desc: '配有柔軟枕頭與草綠被單的小木床' },
  { id: 'gramophone', name: '復古銅管留聲機', icon: '🎵', defaultUnlocked: false, defaultX: 4.8, defaultZ: -0.8, desc: '點擊可播放／暫停黑膠唱片旋轉' },
  { id: 'cattree', name: '豪華貓爬架跳台', icon: '🐾', defaultUnlocked: false, defaultX: 4.5, defaultZ: 2.4, desc: '點擊可愛小白貓會開心跳起打招呼！' },
  { id: 'trophy', name: '100% 週冠軍榮耀金星盃', icon: '🏆', defaultUnlocked: false, defaultX: 3.0, defaultZ: -3.8, desc: '達成單週 100% 面試任務完賽時特別頒發的紀念金盃！' }
];

export const GARDEN_CATALOG = [
  { id: 0, minGardenLv: 1, name: '1號花圃：紅玫瑰', icon: '🌹' },
  { id: 1, minGardenLv: 1, name: '2號藥圃：甘草與薄荷', icon: '🌿' },
  { id: 2, minGardenLv: 1, name: '3號花圃：向日葵', icon: '🌻' },
  { id: 3, minGardenLv: 1, name: '4號藥圃：靈芝草', icon: '🍄' },
  { id: 4, minGardenLv: 1, name: '5號花圃：藍風信子', icon: '🌷' },
  { id: 5, minGardenLv: 1, name: '6號傳奇花圃：黃金玫瑰', icon: '🏵️' },
  { id: 6, minGardenLv: 2, name: '7號擴建圃：法國薰衣草', icon: '💐' },
  { id: 7, minGardenLv: 2, name: '8號擴建圃：紅枸杞', icon: '🍒' },
  { id: 8, minGardenLv: 2, name: '9號擴建圃：粉紅鬱金香', icon: '🌷' },
  { id: 9, minGardenLv: 3, name: '10號皇家圃：天山雪蓮', icon: '❄️' },
  { id: 10, minGardenLv: 3, name: '11號皇家圃：奇蹟藍玫瑰', icon: '💙' },
  { id: 11, minGardenLv: 3, name: '12號皇家圃：七彩太陽花', icon: '🌈' },
  { id: 12, minGardenLv: 4, name: '13號溫泉圃：京都紫藤花', icon: '🍇' },
  { id: 13, minGardenLv: 4, name: '14號百草圃：長白山人參', icon: '🥕' },
  { id: 14, minGardenLv: 4, name: '15號溫泉圃：翡翠蝴蝶蘭', icon: '🌺' },
  { id: 15, minGardenLv: 5, name: '16號莊園圃：星光夜來香', icon: '🌟' },
  { id: 16, minGardenLv: 5, name: '17號莊園圃：永恆彩虹玫瑰', icon: '🌹' },
  { id: 17, minGardenLv: 5, name: '18號莊園圃：滿分金蘋果苗', icon: '🍎' }
];

export const FISH_CATALOG = [
  { id: 'clownfish', name: '小丑魚 (Clownfish)', icon: '🐠', rarity: '常見', bells: 180, desc: '橙白相間的熱帶小魚' },
  { id: 'blackbass', name: '黑鱸魚 (Black Bass)', icon: '🐟', rarity: '常見', bells: 220, desc: '藍河最經典的常客！' },
  { id: 'koi', name: '紅白錦鯉 (Nishikigoi)', icon: '🎏', rarity: '稀有', bells: 550, desc: '象徵面試旗開得勝的幸運錦鯉' },
  { id: 'goldfish', name: '蘭壽金魚 (Ranchu)', icon: '🐡', rarity: '稀有', bells: 700, desc: '圓滾滾的可愛金魚' },
  { id: 'sturgeon', name: '中華鱘 (Sturgeon)', icon: '🦈', rarity: '極稀有', bells: 1300, desc: '體型龐大的遠古巡游魚類' },
  { id: 'coelacanth', name: '活化石腔棘魚 (Coelacanth)', icon: '🐋', rarity: '傳說級', bells: 2500, desc: '釣魚圖鑑最高榮耀！' }
];

export const CRITTER_CATALOG = [
  { id: 'monarch', name: '黃粉蝶 (Yellow Butterfly)', icon: '🦋', rarity: '常見', bells: 160, desc: '常在河畔花朵飛舞的黃蝴蝶' },
  { id: 'morpho', name: '大藍閃蝶 (Emperor Butterfly)', icon: '🦋', rarity: '稀有', bells: 400, desc: '翅膀閃耀金屬藍光的名貴蝴蝶' },
  { id: 'ladybug', name: '七星瓢蟲 (Ladybug)', icon: '🐞', rarity: '常見', bells: 200, desc: '停在鬱金香上的幸運小昆蟲' },
  { id: 'bee', name: '意大利蜜蜂 (Honeybee)', icon: '🐝', rarity: '常見', bells: 200, desc: '忙於為果園採集花蜜' },
  { id: 'firefly', name: '螢火蟲 (Firefly)', icon: '✨', rarity: '夜間限定', bells: 300, desc: '在夜間模式下出現機率大增，發出溫暖綠光！' },
  { id: 'mantis', name: '蘭花螳螂 (Orchid Mantis)', icon: '🌸', rarity: '稀有', bells: 600, desc: '偽裝成粉紅花瓣的高手' },
  { id: 'atlas', name: '皇蛾 (Atlas Moth)', icon: '🦋', rarity: '極稀有', bells: 1200, desc: '體型巨大的傳奇巨蛾' },
  { id: 'goldstag', name: '黃金鬼艷鍬形蟲 (Golden Stag)', icon: '🐞', rarity: '傳說級', bells: 2000, desc: '金色榮譽甲蟲！' }
];

export const NPC_CATALOG = {
  kk: { name: 'DJ K.K. 主考官', emoji: '🐶', pitch: 280, role: '禮儀與時事總部' },
  mochi: { name: 'Dr. Mochi 協調導師', emoji: '🐱', pitch: 480, role: '粵語小組討論教練' },
  hoot: { name: 'Prof. Hoot 創科導師', emoji: '🦉', pitch: 310, role: '英語個人面見考官' },
  barnaby: { name: 'Chef Barnaby 口試教練', emoji: '🐻', pitch: 230, role: '朗讀與團隊協作導師' }
};

export const GACHA_COST_STARS = 3;
export const RESPAWN_COOLDOWN_MS = 8 * 60 * 60 * 1000; // 8 hours
export const DAILY_HARVEST_LIMIT = 3;

export const TOOL_META = {
  water: { id: 'water', icon: '🚿', name: '水壺' },
  rod: { id: 'rod', icon: '🎣', name: '魚竿' },
  net: { id: 'net', icon: '🕸️', name: '捕蟲網' },
  shovel: { id: 'shovel', icon: '⛏️', name: '鏟子' },
  axe: { id: 'axe', icon: '🔨', name: '斧頭' }
};

export function formatCooldownRemaining(ms) {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return mins > 0 ? `${hrs} 小時 ${mins} 分鐘` : `${hrs} 小時`;
  }
  if (mins > 0) {
    return secs > 0 ? `${mins} 分 ${secs} 秒` : `${mins} 分鐘`;
  }
  return `${secs} 秒`;
}

export const PET_CATALOG = [
  { id: 'shiba', name: '豆柴小汪 (Shiba Pup)', icon: '🐕', rarity: 'R', weight: 26, bodyHex: 0xe09f3e, accentHex: 0xfff8e7, collarHex: 0xe63946, soundText: '汪汪！自信滿滿！', desc: '忠心活潑的小柴犬，陪你從容行入面試室！' },
  { id: 'calico', name: '橘白小奶貓 (Ginger Kitty)', icon: '🐱', rarity: 'R', weight: 26, bodyHex: 0xf4a261, accentHex: 0xffffff, collarHex: 0x3ea6ec, soundText: '喵～！保持微笑！', desc: '愛撒嬌的橘白小貓，完成任務會開心跳起！' },
  { id: 'bunny', name: '雪球垂耳兔 (Snowy Bunny)', icon: '🐰', rarity: 'R', weight: 22, bodyHex: 0xfffdf9, accentHex: 0xffafcc, collarHex: 0xff70a6, soundText: '蹦蹦跳！好表現！', desc: '提醒你留意安靜同學的雪白垂耳兔！' },
  { id: 'hamster', name: '葵花籽小倉鼠 (Golden Hammy)', icon: '🐹', rarity: 'SR', weight: 12, bodyHex: 0xf6bd60, accentHex: 0xfffdf7, collarHex: 0x52b788, soundText: '吱吱！好順暢！', desc: '面珠墩圓滾滾的稀有金色小倉鼠！' },
  { id: 'panda', name: '竹葉小熊貓 (Mini Panda)', icon: '🐼', rarity: 'SR', weight: 10, bodyHex: 0xfffdf9, accentHex: 0x231912, collarHex: 0x2a9d8f, soundText: '淡定！Stay Calm!', desc: '戴住竹葉領巾的沉穩稀有小熊貓！' },
  { id: 'starlight_deer', name: '星光金角小鹿 (Starlight Fawn)', icon: '🦌', rarity: 'SSR', weight: 4, bodyHex: 0xffe5ec, accentHex: 0xffd166, collarHex: 0x9b5de5, soundText: '星光閃耀！面試加油！', desc: '傳說級星光守護小鹿，象徵週完成率 100% 榮耀！' }
];

export function getHKTDateString(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Hong_Kong',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(date);
  } catch (e) {
    return date.toISOString().slice(0, 10);
  }
}

export function getHKTTimeString(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Hong_Kong',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(date);
  } catch (e) {
    return '00:00';
  }
}

export class LocalStorageAdapter {
  constructor(key = STORAGE_KEY) {
    this.key = key;
  }

  load() {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  save(data) {
    try {
      localStorage.setItem(this.key, JSON.stringify(data));
    } catch (e) {}
  }

  clear() {
    try {
      localStorage.removeItem(this.key);
    } catch (e) {}
  }
}

function buildDefaultFurnitureState() {
  const map = {};
  FURNITURE_CATALOG.forEach((f) => {
    map[f.id] = {
      unlocked: f.defaultUnlocked,
      placed: f.defaultUnlocked,
      x: f.defaultX,
      z: f.defaultZ,
      rotY: 0
    };
  });
  return map;
}

export function createDefaultState() {
  return {
    version: 2,
    profile: {
      playerName: 'Explorer',
      targetSchoolLabel: '心儀 Band 1 英中',
      interviewDate: '',
      leadershipTag: '學校風紀服務 (School Prefect duty)',
      stemAchievementTag: '校際機械人隊比賽獲獎與除錯經歷 (STEM Robotics Team award & debugging)',
      soundEnabled: true,
      bilingualMode: true
    },
    town: {
      bells: 1200,
      starTokens: 2,
      petTreats: 1,
      shovelCharges: 3,
      comboStreak: 0,
      maxCombo: 0,
      equippedPetId: null,
      petsOwned: {},
      waterDrops: 5,
      bugNets: 5,
      fishBaits: 5,
      harvestBag: 2,
      fruitCount: 3,
      indoorLv: 1,
      outdoorLv: 1,
      outfitIndex: 0,
      currentTool: 'net',
      lightingMode: 'day',
      activeWeekId: 'week_01',
      resourceCooldowns: {
        trees: {},
        bugs: {},
        fish: {}
      },
      dailyHarvest: {
        date: getHKTDateString(),
        bug: 0,
        fish: 0,
        tree: 0
      },
      furniture: buildDefaultFurnitureState(),
      gardenStages: [3, 2, 1, 1, 0, 0, 1, 1, 2, 1, 2, 3, 2, 1, 2, 2, 3, 3],
      crittersCaught: { monarch: 1 },
      fishCaught: { clownfish: 1 },
      npcFriendship: {
        kk: { level: 1, exp: 20 },
        mochi: { level: 1, exp: 20 },
        hoot: { level: 1, exp: 20 },
        barnaby: { level: 1, exp: 20 }
      }
    },
    weeks: {},
    journal: {
      days: {}
    }
  };
}

function safeInt(val, fallback, min = 0, max = 9999999) {
  return typeof val === 'number' && Number.isFinite(val)
    ? Math.max(min, Math.min(max, Math.floor(val)))
    : fallback;
}

export class GameStore {
  constructor(eventBus, adapter = new LocalStorageAdapter()) {
    this.eventBus = eventBus;
    this.adapter = adapter;
    this.state = this.#loadOrInit();
  }

  #loadOrInit() {
    const def = createDefaultState();
    const saved = this.adapter.load();
    if (!saved || typeof saved !== 'object') return def;

    if (saved.profile && typeof saved.profile === 'object') {
      const sp = saved.profile;
      if (typeof sp.playerName === 'string' && sp.playerName.trim()) {
        def.profile.playerName = sp.playerName.trim().slice(0, 24);
      }
      if (typeof sp.targetSchoolLabel === 'string' && sp.targetSchoolLabel.trim()) {
        def.profile.targetSchoolLabel = sp.targetSchoolLabel.trim().slice(0, 40);
      }
      if (typeof sp.interviewDate === 'string') {
        def.profile.interviewDate = sp.interviewDate.trim().slice(0, 20);
      }
      if (typeof sp.leadershipTag === 'string' && sp.leadershipTag.trim()) {
        def.profile.leadershipTag = sp.leadershipTag.trim().slice(0, 90);
      }
      if (typeof sp.stemAchievementTag === 'string' && sp.stemAchievementTag.trim()) {
        def.profile.stemAchievementTag = sp.stemAchievementTag.trim().slice(0, 110);
      }
      if (typeof sp.soundEnabled === 'boolean') def.profile.soundEnabled = sp.soundEnabled;
      if (typeof sp.bilingualMode === 'boolean') def.profile.bilingualMode = sp.bilingualMode;
    }

    if (saved.town && typeof saved.town === 'object') {
      const t = saved.town;
      def.town.bells = safeInt(t.bells, def.town.bells);
      def.town.starTokens = safeInt(t.starTokens, def.town.starTokens, 0, 9999);
      def.town.petTreats = safeInt(t.petTreats, def.town.petTreats, 0, 999);
      def.town.shovelCharges = safeInt(t.shovelCharges, def.town.shovelCharges, 0, 999);
      def.town.comboStreak = safeInt(t.comboStreak, def.town.comboStreak, 0, 9999);
      def.town.maxCombo = safeInt(t.maxCombo, def.town.maxCombo, 0, 9999);

      if (t.petsOwned && typeof t.petsOwned === 'object') {
        const cleanPets = {};
        PET_CATALOG.forEach((p) => {
          const entry = t.petsOwned[p.id];
          if (entry && typeof entry === 'object') {
            cleanPets[p.id] = {
              level: safeInt(entry.level, 1, 1, 10),
              exp: safeInt(entry.exp, 0, 0, 99),
              count: safeInt(entry.count, 1, 1, 999)
            };
          }
        });
        def.town.petsOwned = cleanPets;
      }
      if (typeof t.equippedPetId === 'string' && PET_CATALOG.some((p) => p.id === t.equippedPetId) && def.town.petsOwned[t.equippedPetId]) {
        def.town.equippedPetId = t.equippedPetId;
      }
      def.town.waterDrops = safeInt(t.waterDrops, def.town.waterDrops, 0, 999);
      def.town.bugNets = safeInt(t.bugNets, def.town.bugNets, 0, 999);
      def.town.fishBaits = safeInt(t.fishBaits, def.town.fishBaits, 0, 999);
      def.town.harvestBag = safeInt(t.harvestBag, def.town.harvestBag, 0, 999);
      def.town.fruitCount = safeInt(t.fruitCount, def.town.fruitCount, 0, 999);
      def.town.indoorLv = safeInt(t.indoorLv, 1, 1, 5);
      def.town.outdoorLv = safeInt(t.outdoorLv, 1, 1, 5);
      def.town.outfitIndex = safeInt(t.outfitIndex, 0, 0, 3);
      if (['water', 'rod', 'net', 'shovel', 'axe'].includes(t.currentTool)) def.town.currentTool = t.currentTool;
      if (['day', 'dusk', 'night'].includes(t.lightingMode)) def.town.lightingMode = t.lightingMode;
      if (typeof t.activeWeekId === 'string' && t.activeWeekId) def.town.activeWeekId = t.activeWeekId;

      const now = Date.now();
      const maxFuture = now + RESPAWN_COOLDOWN_MS;
      if (t.resourceCooldowns && typeof t.resourceCooldowns === 'object') {
        ['trees', 'bugs', 'fish'].forEach((kind) => {
          const bucket = t.resourceCooldowns[kind];
          if (bucket && typeof bucket === 'object') {
            Object.keys(bucket).forEach((idxKey) => {
              const ts = bucket[idxKey];
              if (typeof ts === 'number' && Number.isFinite(ts) && ts > now) {
                def.town.resourceCooldowns[kind][idxKey] = Math.min(Math.floor(ts), maxFuture);
              }
            });
          }
        });
      }
      const todayStr = getHKTDateString();
      if (t.dailyHarvest && typeof t.dailyHarvest === 'object' && t.dailyHarvest.date === todayStr) {
        def.town.dailyHarvest = {
          date: todayStr,
          bug: safeInt(t.dailyHarvest.bug, 0, 0, DAILY_HARVEST_LIMIT),
          fish: safeInt(t.dailyHarvest.fish, 0, 0, DAILY_HARVEST_LIMIT),
          tree: safeInt(t.dailyHarvest.tree, 0, 0, DAILY_HARVEST_LIMIT)
        };
      }

      if (t.furniture && typeof t.furniture === 'object') {
        Object.keys(def.town.furniture).forEach((fid) => {
          const sf = t.furniture[fid];
          if (sf && typeof sf === 'object') {
            def.town.furniture[fid] = {
              unlocked: Boolean(sf.unlocked),
              placed: sf.placed !== false && Boolean(sf.unlocked),
              x: typeof sf.x === 'number' && Number.isFinite(sf.x) ? sf.x : def.town.furniture[fid].x,
              z: typeof sf.z === 'number' && Number.isFinite(sf.z) ? sf.z : def.town.furniture[fid].z,
              rotY: typeof sf.rotY === 'number' && Number.isFinite(sf.rotY) ? sf.rotY : 0
            };
          }
        });
      }

      if (Array.isArray(t.gardenStages)) {
        def.town.gardenStages = def.town.gardenStages.map((v, i) => safeInt(t.gardenStages[i], v, 0, 3));
      }
      if (t.crittersCaught && typeof t.crittersCaught === 'object') {
        def.town.crittersCaught = t.crittersCaught;
      }
      if (t.fishCaught && typeof t.fishCaught === 'object') {
        def.town.fishCaught = t.fishCaught;
      }
      if (t.npcFriendship && typeof t.npcFriendship === 'object') {
        Object.keys(def.town.npcFriendship).forEach((k) => {
          if (t.npcFriendship[k]) {
            def.town.npcFriendship[k] = {
              level: safeInt(t.npcFriendship[k].level, 1, 1, 99),
              exp: safeInt(t.npcFriendship[k].exp, 0, 0, 99)
            };
          }
        });
      }
    }

    if (saved.weeks && typeof saved.weeks === 'object') {
      def.weeks = saved.weeks;
    }
    if (saved.journal && typeof saved.journal === 'object' && saved.journal.days) {
      def.journal.days = saved.journal.days;
    }
    return def;
  }

  save() {
    this.adapter.save(this.state);
    this.eventBus.emit('store:changed', { state: this.state });
  }

  getProfile() {
    return this.state.profile;
  }

  getTown() {
    return this.state.town;
  }

  getWeekProgress(weekId) {
    if (!this.state.weeks[weekId] || typeof this.state.weeks[weekId] !== 'object') {
      this.state.weeks[weekId] = {
        completedMissionIds: [],
        missionReflections: {},
        bonusTags: {},
        certificateUnlockedAt: null,
        practiceSeconds: 0,
        lastCompletedAt: ''
      };
    }
    const w = this.state.weeks[weekId];
    if (!Array.isArray(w.completedMissionIds)) w.completedMissionIds = [];
    if (!w.missionReflections || typeof w.missionReflections !== 'object') w.missionReflections = {};
    if (!w.bonusTags || typeof w.bonusTags !== 'object') w.bonusTags = {};
    w.practiceSeconds = safeInt(w.practiceSeconds, 0);
    return w;
  }

  getWeekStats(weekPack) {
    if (!weekPack || !Array.isArray(weekPack.missions)) {
      return {
        completedCount: 0,
        totalCount: 0,
        percent: 0,
        engDone: 0,
        engTotal: 0,
        cantoneseDone: 0,
        cantoneseTotal: 0,
        etiquetteDone: 0,
        etiquetteTotal: 0,
        isHundredPercent: false,
        certificateUnlockedAt: null
      };
    }
    const prog = this.getWeekProgress(weekPack.id);
    const doneSet = new Set(prog.completedMissionIds);

    const engList = weekPack.missions.filter((m) => m.missionType === 'ENGLISH_INDIVIDUAL');
    const canList = weekPack.missions.filter((m) => m.missionType === 'CANTONESE_GROUP');
    const etiList = weekPack.missions.filter((m) => m.missionType === 'ETIQUETTE_CHECK');

    const engDone = engList.filter((m) => doneSet.has(m.id)).length;
    const cantoneseDone = canList.filter((m) => doneSet.has(m.id)).length;
    const etiquetteDone = etiList.filter((m) => doneSet.has(m.id)).length;
    const totalCount = weekPack.missions.length;
    const completedCount = weekPack.missions.filter((m) => doneSet.has(m.id)).length;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      completedCount,
      totalCount,
      percent,
      engDone,
      engTotal: engList.length,
      cantoneseDone,
      cantoneseTotal: canList.length,
      etiquetteDone,
      etiquetteTotal: etiList.length,
      isHundredPercent: totalCount > 0 && completedCount === totalCount,
      certificateUnlockedAt: prog.certificateUnlockedAt || null
    };
  }

  #ensureDayEntry(dateKey = getHKTDateString()) {
    if (!this.state.journal.days[dateKey]) {
      this.state.journal.days[dateKey] = {
        missionsCompleted: 0,
        oralSessions: 0,
        practiceSeconds: 0,
        topics: []
      };
    }
    const day = this.state.journal.days[dateKey];
    if (!Array.isArray(day.topics)) day.topics = [];
    return day;
  }

  completeMission({ weekPack, mission, reflectionChecks = [], bonusStars = 0, practiceSec = 0, skillNotes = [] }) {
    const today = getHKTDateString();
    const nowTime = getHKTTimeString();
    const prog = this.getWeekProgress(weekPack.id);
    const day = this.#ensureDayEntry(today);

    const isFirstTime = !prog.completedMissionIds.includes(mission.id);
    if (isFirstTime) {
      prog.completedMissionIds.push(mission.id);
    }

    prog.missionReflections[mission.id] = {
      checkedItems: reflectionChecks,
      completedAt: `${today} ${nowTime}`,
      skillNotes
    };
    prog.practiceSeconds += safeInt(practiceSec, 0, 0, 7200);
    prog.lastCompletedAt = `${today} ${nowTime}`;

    day.missionsCompleted += 1;
    day.practiceSeconds += safeInt(practiceSec, 0, 0, 7200);
    if (!day.topics.includes(mission.shortTab)) {
      day.topics.push(mission.shortTab);
    }

    this.state.town.comboStreak += 1;
    this.state.town.maxCombo = Math.max(this.state.town.maxCombo, this.state.town.comboStreak);

    let earnedBells = isFirstTime ? 200 : 80;
    let earnedStars = (isFirstTime ? 2 : 0) + safeInt(bonusStars, 0, 0, 5);
    let unlockedFurniture = null;

    if (isFirstTime) {
      this.state.town.waterDrops += 1;
      this.state.town.bugNets += 1;
      this.state.town.fishBaits += 1;
      this.state.town.shovelCharges += 1;

      const nextFurn = FURNITURE_CATALOG.find(
        (f) => f.id !== 'trophy' && !this.state.town.furniture[f.id]?.unlocked
      );
      if (nextFurn) {
        this.state.town.furniture[nextFurn.id].unlocked = true;
        this.state.town.furniture[nextFurn.id].placed = true;
        unlockedFurniture = nextFurn;
      }
    }

    const statsAfter = this.getWeekStats(weekPack);
    let justCompletedWeek = false;
    if (statsAfter.isHundredPercent && !prog.certificateUnlockedAt) {
      prog.certificateUnlockedAt = `${today} ${nowTime}`;
      justCompletedWeek = true;
      earnedBells += 500;
      earnedStars += 5;
      this.state.town.petTreats += 2;
      if (this.state.town.furniture.trophy && !this.state.town.furniture.trophy.unlocked) {
        this.state.town.furniture.trophy.unlocked = true;
        this.state.town.furniture.trophy.placed = true;
        unlockedFurniture = FURNITURE_CATALOG.find((f) => f.id === 'trophy');
      }
    }

    this.state.town.bells += earnedBells;
    this.state.town.starTokens += earnedStars;
    this.save();

    return {
      isFirstTime,
      earnedBells,
      earnedStars,
      unlockedFurniture,
      justCompletedWeek,
      stats: this.getWeekStats(weekPack),
      comboStreak: this.state.town.comboStreak
    };
  }

  recordOralPractice(rewardBells = 120) {
    const day = this.#ensureDayEntry();
    day.oralSessions += 1;
    this.state.town.comboStreak += 1;
    this.state.town.maxCombo = Math.max(this.state.town.maxCombo, this.state.town.comboStreak);
    this.state.town.bells += rewardBells;
    this.state.town.starTokens += 1;
    this.save();
    return { comboStreak: this.state.town.comboStreak };
  }

  pullPetGacha() {
    const town = this.state.town;
    if (town.starTokens < GACHA_COST_STARS) {
      return { ok: false, reason: 'no_stars', needed: GACHA_COST_STARS - town.starTokens };
    }
    town.starTokens -= GACHA_COST_STARS;

    const totalWeight = PET_CATALOG.reduce((sum, p) => sum + p.weight, 0);
    let roll = Math.random() * totalWeight;
    let pet = PET_CATALOG[0];
    for (const candidate of PET_CATALOG) {
      roll -= candidate.weight;
      if (roll <= 0) {
        pet = candidate;
        break;
      }
    }

    const existing = town.petsOwned[pet.id];
    if (!existing) {
      town.petsOwned[pet.id] = { level: 1, exp: 0, count: 1 };
      town.equippedPetId = pet.id;
      this.save();
      return { ok: true, pet, isNew: true, level: 1, exp: 0, leveledUp: false };
    }

    existing.count += 1;
    town.petTreats += 1;
    existing.exp += 50;
    let leveledUp = false;
    while (existing.exp >= 100 && existing.level < 10) {
      existing.exp -= 100;
      existing.level += 1;
      leveledUp = true;
    }
    if (existing.level >= 10) existing.exp = 0;
    if (!town.equippedPetId) {
      town.equippedPetId = pet.id;
    }
    this.save();
    return { ok: true, pet, isNew: false, level: existing.level, exp: existing.exp, leveledUp };
  }

  equipPet(petId) {
    const town = this.state.town;
    if (petId === null) {
      town.equippedPetId = null;
    } else if (town.petsOwned[petId]) {
      town.equippedPetId = petId;
    }
    this.save();
    return town.equippedPetId;
  }

  feedPet(petId) {
    const town = this.state.town;
    const entry = town.petsOwned[petId];
    if (!entry) return { ok: false, reason: 'not_owned' };
    if (town.petTreats <= 0) return { ok: false, reason: 'no_treats' };

    town.petTreats -= 1;
    entry.exp += 50;
    let leveledUp = false;
    while (entry.exp >= 100 && entry.level < 10) {
      entry.exp -= 100;
      entry.level += 1;
      leveledUp = true;
    }
    if (entry.level >= 10) entry.exp = 0;
    this.save();
    return { ok: true, level: entry.level, exp: entry.exp, leveledUp, remainingTreats: town.petTreats };
  }

  setPlayerName(name) {
    const clean = (name || '').trim().slice(0, 24);
    this.state.profile.playerName = clean || 'Explorer';
    this.save();
  }

  updateLocalProfile(patch = {}) {
    const p = this.state.profile;
    if (typeof patch.playerName === 'string') p.playerName = patch.playerName.trim().slice(0, 24) || 'Explorer';
    if (typeof patch.targetSchoolLabel === 'string') p.targetSchoolLabel = patch.targetSchoolLabel.trim().slice(0, 40) || '心儀 Band 1 英中';
    if (typeof patch.interviewDate === 'string') p.interviewDate = patch.interviewDate.trim().slice(0, 20);
    if (typeof patch.leadershipTag === 'string') p.leadershipTag = patch.leadershipTag.trim().slice(0, 90) || p.leadershipTag;
    if (typeof patch.stemAchievementTag === 'string') p.stemAchievementTag = patch.stemAchievementTag.trim().slice(0, 110) || p.stemAchievementTag;
    this.save();
  }

  toggleSound() {
    this.state.profile.soundEnabled = !this.state.profile.soundEnabled;
    this.save();
    return this.state.profile.soundEnabled;
  }

  toggleBilingual() {
    this.state.profile.bilingualMode = !this.state.profile.bilingualMode;
    this.save();
    return this.state.profile.bilingualMode;
  }

  setActiveWeekId(weekId) {
    this.state.town.activeWeekId = weekId;
    this.save();
  }

  updateFurnitureTransform(id, patch) {
    const cur = this.state.town.furniture[id];
    if (!cur) return;
    this.state.town.furniture[id] = { ...cur, ...patch };
    this.save();
  }

  giftNpc(npcKey) {
    if (this.state.town.harvestBag <= 0) return { ok: false, reason: 'no_gift' };
    const npc = this.state.town.npcFriendship[npcKey];
    if (!npc) return { ok: false, reason: 'invalid_npc' };
    this.state.town.harvestBag -= 1;
    npc.exp += 40;
    let leveledUp = false;
    while (npc.exp >= 100) {
      npc.level += 1;
      npc.exp -= 100;
      leveledUp = true;
    }
    this.state.town.bells += 100;
    this.save();
    return { ok: true, level: npc.level, exp: npc.exp, leveledUp, remainingGifts: this.state.town.harvestBag };
  }

  buildParentSummaryReport(weekPack) {
    const today = getHKTDateString();
    const stats = this.getWeekStats(weekPack);
    const prog = this.getWeekProgress(weekPack.id);
    const doneSet = new Set(prog.completedMissionIds);
    const mins = Math.max(1, Math.round((prog.practiceSeconds || 0) / 60));

    const completedTitles = weekPack.missions
      .filter((m) => doneSet.has(m.id))
      .map((m) => `  ✅ ${m.dayLabel || `Day ${m.num}`}：${m.missionTitle}`);
    const pendingTitles = weekPack.missions
      .filter((m) => !doneSet.has(m.id))
      .map((m) => `  ○ ${m.dayLabel || `Day ${m.num}`}：${m.missionTitle}`);

    const lines = [
      `🎙️ 升中面試每週實戰摘要 (${today} HKT)`,
      `週次主題：${weekPack.title}`,
      `完成進度：${stats.completedCount}/${stats.totalCount} 任務 (${stats.percent}%)｜累計開聲演練約 ${mins} 分鐘`,
      `分項表現：🎙️ 英文個人 ${stats.engDone}/${stats.engTotal} ｜ 💬 粵語小組 ${stats.cantoneseDone}/${stats.cantoneseTotal} ｜ 🎀 禮儀 ${stats.etiquetteDone}/${stats.etiquetteTotal}`,
      stats.isHundredPercent ? `🏆 本週 100% 達標證書已解鎖 (${stats.certificateUnlockedAt})！` : '',
      '',
      completedTitles.length > 0 ? '已完成項目：\n' + completedTitles.join('\n') : '已完成項目：暫無',
      pendingTitles.length > 0 ? '\n本週餘下待完成：\n' + pendingTitles.join('\n') : '',
      '',
      '👨‍👩‍👧 週末家長真人對練重點：',
      ...(weekPack.weekendParentTips || []).map((t, i) => `${i + 1}. ${t.title} — ${t.coachPoint}`)
    ];
    return lines.filter(Boolean).join('\n');
  }

  #ensureDailyHarvestToday() {
    const today = getHKTDateString();
    if (!this.state.town.dailyHarvest || this.state.town.dailyHarvest.date !== today) {
      this.state.town.dailyHarvest = { date: today, bug: 0, fish: 0, tree: 0 };
    }
    return this.state.town.dailyHarvest;
  }

  getDailyHarvestStatus(kind) {
    const dh = this.#ensureDailyHarvestToday();
    const used = safeInt(dh[kind], 0, 0, DAILY_HARVEST_LIMIT);
    return {
      used,
      limit: DAILY_HARVEST_LIMIT,
      remaining: Math.max(0, DAILY_HARVEST_LIMIT - used)
    };
  }

  recordHarvestInteraction(kind, cooldownBucket, entityIndex, respawnAt) {
    const dh = this.#ensureDailyHarvestToday();
    dh[kind] = Math.min(DAILY_HARVEST_LIMIT, safeInt(dh[kind], 0, 0, DAILY_HARVEST_LIMIT) + 1);
    if (!this.state.town.resourceCooldowns || typeof this.state.town.resourceCooldowns !== 'object') {
      this.state.town.resourceCooldowns = { trees: {}, bugs: {}, fish: {} };
    }
    if (!this.state.town.resourceCooldowns[cooldownBucket]) {
      this.state.town.resourceCooldowns[cooldownBucket] = {};
    }
    this.state.town.resourceCooldowns[cooldownBucket][String(entityIndex)] = respawnAt;
  }

  resetAllSave() {
    this.adapter.clear();
    this.state = createDefaultState();
    this.save();
  }
}
