export const STORAGE_KEY = 'p6_eng_town_v1';

export const FURNITURE_CATALOG = [
  { id: 'rug', name: '森系綠葉圓地毯', icon: '🌸', defaultUnlocked: true, defaultX: 0.4, defaultZ: 0.4, desc: '鋪在房間中央的柔軟編織圓地毯' },
  { id: 'plant', name: '龜背竹大盆栽', icon: '🌿', defaultUnlocked: true, defaultX: 4.8, defaultZ: -3.9, desc: '充滿生機的動森風闊葉植物' },
  { id: 'sofa', name: '奶油暖色雙人梳化', icon: '🛋️', defaultUnlocked: false, defaultX: 0.8, defaultZ: -3.8, desc: '鬆軟舒適的暖黃色布藝梳化' },
  { id: 'bookshelf', name: '百子櫃與學習書架', icon: '📚', defaultUnlocked: false, defaultX: -5.4, defaultZ: -1.6, desc: '點擊可隨機彈出本單元溫習金句！' },
  { id: 'table', name: '原木茶几與抹茶套裝', icon: '🍵', defaultUnlocked: false, defaultX: 0.8, defaultZ: -0.8, desc: '點擊飲一杯抹茶，恢復活力 (+30 💰)' },
  { id: 'lamp', name: '暖光蘑菇落地燈', icon: '💡', defaultUnlocked: false, defaultX: -4.8, defaultZ: -3.9, desc: '點擊可開關室內溫馨暖光燈' },
  { id: 'bed', name: '北歐木框格子床', icon: '🛏️', defaultUnlocked: false, defaultX: -4.4, defaultZ: 2.2, desc: '配有柔軟枕頭與草綠被單的小木床' },
  { id: 'gramophone', name: '復古銅管留聲機', icon: '🎵', defaultUnlocked: false, defaultX: 4.8, defaultZ: -0.8, desc: '點擊可播放／暫停黑膠唱片旋轉' },
  { id: 'cattree', name: '豪華貓爬架跳台', icon: '🐾', defaultUnlocked: false, defaultX: 4.5, defaultZ: 2.4, desc: '點擊可愛小白貓會開心跳起打招呼！' },
  { id: 'trophy', name: '英語大成功金星盃', icon: '🏆', defaultUnlocked: false, defaultX: 3.0, defaultZ: -3.8, desc: '象徵呈分試與升中面試勇奪佳績的榮耀獎盃！' }
];

export const GARDEN_CATALOG = [
  { id: 0, minGardenLv: 1, name: '1號花圃：紅玫瑰', icon: '🌹' },
  { id: 1, minGardenLv: 1, name: '2號藥圃：甘草與薄荷', icon: '🌿' },
  { id: 2, minGardenLv: 1, name: '3號花圃：向日葵', icon: '🌻' },
  { id: 3, minGardenLv: 1, name: '4號藥圃：靈芝草', icon: '🍄' },
  { id: 4, minGardenLv: 1, name: '5號花圃：藍風信子', icon: '🌷' },
  { id: 5, minGardenLv: 1, name: '6號傳奇花圃：黃金玫瑰', icon: '🏵️' },
  { id: 6, minGardenLv: 2, name: '7號擴建圃：法國薰衣草', icon: '🪻' },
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
  { id: 'koi', name: '紅白錦鯉 (Nishikigoi)', icon: '🎏', rarity: '稀有', bells: 550, desc: '象徵考試與面試高分過關的幸運錦鯉' },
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
  { id: 'goldstag', name: '黃金鬼艷鍬形蟲 (Golden Stag)', icon: '🐞', rarity: '傳說級', bells: 2000, desc: '圖書館館長夢寐以求的金色甲蟲！' }
];

export const NPC_CATALOG = {
  kk: { name: 'DJ K.K. 狗狗廣播員', emoji: '🐶', pitch: 280, role: '市政廳・聆聽與考官追問' },
  mochi: { name: 'Dr. Mochi 白貓店長', emoji: '🐱', pitch: 480, role: '詞性、改錯與品格情境' },
  hoot: { name: 'Prof. Hoot 貓頭鷹館長', emoji: '🦉', pitch: 310, role: '時態、創科與閱讀讀本' },
  barnaby: { name: 'Chef Barnaby 烘焙小熊', emoji: '🐻', pitch: 230, role: '詞彙、自我介紹與小組討論' }
};

export const GACHA_COST_STARS = 3;

export const PET_CATALOG = [
  { id: 'shiba', name: '豆柴小汪 (Shiba Pup)', icon: '🐕', rarity: 'R', weight: 26, bodyHex: 0xe09f3e, accentHex: 0xfff8e7, collarHex: 0xe63946, soundText: '汪汪！Woof!', desc: '忠心活潑的小柴犬，最鍾意跟住主人跑勻全鎮！' },
  { id: 'calico', name: '橘白小奶貓 (Ginger Kitty)', icon: '🐱', rarity: 'R', weight: 26, bodyHex: 0xf4a261, accentHex: 0xffffff, collarHex: 0x3ea6ec, soundText: '喵～！Meow!', desc: '愛撒嬌的橘白小貓，答啱題目會開心跳起！' },
  { id: 'bunny', name: '雪球垂耳兔 (Snowy Bunny)', icon: '🐰', rarity: 'R', weight: 22, bodyHex: 0xfffdf9, accentHex: 0xffafcc, collarHex: 0xff70a6, soundText: '蹦蹦跳！Hop!', desc: '長長耳朵一跳一跳的雪白垂耳兔！' },
  { id: 'hamster', name: '葵花籽小倉鼠 (Golden Hammy)', icon: '🐹', rarity: 'SR', weight: 12, bodyHex: 0xf6bd60, accentHex: 0xfffdf7, collarHex: 0x52b788, soundText: '吱吱！Squeak!', desc: '面珠墩圓滾滾的稀有金色小倉鼠！' },
  { id: 'panda', name: '竹葉小熊貓 (Mini Panda)', icon: '🐼', rarity: 'SR', weight: 10, bodyHex: 0xfffdf9, accentHex: 0x231912, collarHex: 0x2a9d8f, soundText: '滾滾～Bamboo!', desc: '戴住竹葉領巾的超萌稀有小熊貓！' },
  { id: 'starlight_deer', name: '星光金角小鹿 (Starlight Fawn)', icon: '🦌', rarity: 'SSR', weight: 4, bodyHex: 0xffe5ec, accentHex: 0xffd166, collarHex: 0x9b5de5, soundText: '星光閃耀！Sparkle!', desc: '傳說級星光守護小鹿，頭頂閃耀金色星角與光環！' }
];

export const DAILY_STAMPS = [
  '💪 今日狀態極佳！',
  '🔍 留心動詞字尾與介詞',
  '🗣️ 完成 PREP 口試對練',
  '🎯 錯題清零達標'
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
    version: 1,
    profile: {
      playerName: 'Explorer',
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
      activePackId: 's1-interview-mastery',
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
    packs: {},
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
      if (typeof saved.profile.playerName === 'string' && saved.profile.playerName.trim()) {
        def.profile.playerName = saved.profile.playerName.trim().slice(0, 20);
      }
      if (typeof saved.profile.soundEnabled === 'boolean') def.profile.soundEnabled = saved.profile.soundEnabled;
      if (typeof saved.profile.bilingualMode === 'boolean') def.profile.bilingualMode = saved.profile.bilingualMode;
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
      if (typeof t.activePackId === 'string' && t.activePackId) def.town.activePackId = t.activePackId;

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

    if (saved.packs && typeof saved.packs === 'object') {
      def.packs = saved.packs;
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

  getPackProgress(packId) {
    if (!this.state.packs[packId]) {
      this.state.packs[packId] = {
        masteredIds: [],
        mistakeLog: [],
        completedStages: {}
      };
    }
    const p = this.state.packs[packId];
    if (!Array.isArray(p.masteredIds)) p.masteredIds = [];
    if (!Array.isArray(p.mistakeLog)) p.mistakeLog = [];
    if (!p.completedStages || typeof p.completedStages !== 'object') p.completedStages = {};
    return p;
  }

  getPendingMistakes(packId = null) {
    if (packId) {
      return this.getPackProgress(packId).mistakeLog.filter((m) => m.status === 'pending');
    }
    const list = [];
    Object.entries(this.state.packs).forEach(([pid, pData]) => {
      if (!pData || !Array.isArray(pData.mistakeLog)) return;
      pData.mistakeLog.forEach((m) => {
        if (m.status === 'pending') list.push({ ...m, packId: pid });
      });
    });
    return list;
  }

  getAllMistakes(packId = null) {
    const list = [];
    const entries = packId ? [[packId, this.getPackProgress(packId)]] : Object.entries(this.state.packs);
    entries.forEach(([pid, pData]) => {
      if (!pData || !Array.isArray(pData.mistakeLog)) return;
      pData.mistakeLog.forEach((m) => list.push({ ...m, packId: pid }));
    });
    return list.sort((a, b) => (b.lastWrongAt || '').localeCompare(a.lastWrongAt || ''));
  }

  #ensureDayEntry(dateKey = getHKTDateString()) {
    if (!this.state.journal.days[dateKey]) {
      this.state.journal.days[dateKey] = {
        attempts: 0,
        correct: 0,
        oralSessions: 0,
        oralBonusIds: [],
        completedStages: [],
        stamp: ''
      };
    }
    const day = this.state.journal.days[dateKey];
    if (!Array.isArray(day.oralBonusIds)) day.oralBonusIds = [];
    return day;
  }

  recordQuizAttempt({ pack, stage, question, chosenText, isCorrect, spellCorrect = false }) {
    const today = getHKTDateString();
    const nowTime = getHKTTimeString();
    const day = this.#ensureDayEntry(today);
    const prog = this.getPackProgress(pack.id);

    day.attempts += 1;
    if (isCorrect) day.correct += 1;

    const existingMistake = prog.mistakeLog.find((m) => m.questionId === question.id);
    const wasPending = Boolean(existingMistake && existingMistake.status === 'pending');

    let unlockedFurniture = null;
    let earnedBells = 0;
    let earnedStars = 0;
    let multiplierLabel = '1.0x';
    let brokenCombo = 0;
    let clearedMistake = false;
    let recoveryProgress = null;

    if (isCorrect) {
      this.state.town.comboStreak += 1;
      const streak = this.state.town.comboStreak;
      this.state.town.maxCombo = Math.max(this.state.town.maxCombo, streak);
      day.maxCombo = Math.max(day.maxCombo || 0, streak);

      if (streak >= 5) {
        earnedBells = 300;
        earnedStars = 3;
        multiplierLabel = '2.0x ⚡ FEVER';
      } else if (streak >= 3) {
        earnedBells = 225;
        earnedStars = 2;
        multiplierLabel = '1.5x 🔥 連擊';
      } else {
        earnedBells = 150;
        earnedStars = 1;
        multiplierLabel = '1.0x';
      }

      if (spellCorrect) {
        earnedStars += 1;
      }

      if (wasPending) {
        const nextStreak = (existingMistake.recoveryStreak || 0) + 1;
        existingMistake.recoveryStreak = nextStreak;
        if (nextStreak >= 2) {
          existingMistake.status = 'mastered';
          existingMistake.masteredAt = `${today} ${nowTime}`;
          clearedMistake = true;
          recoveryProgress = '2/2';
          earnedStars += 1;
          this.state.town.petTreats += 1;
          if (!prog.masteredIds.includes(question.id)) {
            prog.masteredIds.push(question.id);
          }
        } else {
          recoveryProgress = `${nextStreak}/2`;
        }
      } else {
        if (!prog.masteredIds.includes(question.id)) {
          prog.masteredIds.push(question.id);
        }
        if (existingMistake) {
          existingMistake.status = 'mastered';
          existingMistake.recoveryStreak = Math.max(2, existingMistake.recoveryStreak || 2);
          existingMistake.masteredAt = existingMistake.masteredAt || `${today} ${nowTime}`;
        }
      }

      this.state.town.bells += earnedBells;
      this.state.town.starTokens += earnedStars;
      this.state.town.waterDrops += 1;
      this.state.town.bugNets += 1;
      this.state.town.fishBaits += 1;
      this.state.town.shovelCharges += 1;

      const nextFurn = FURNITURE_CATALOG.find((f) => !this.state.town.furniture[f.id]?.unlocked);
      if (nextFurn) {
        this.state.town.furniture[nextFurn.id].unlocked = true;
        this.state.town.furniture[nextFurn.id].placed = true;
        unlockedFurniture = nextFurn;
      }

      if (stage) {
        const stageQs = pack.questions.filter((q) => q.stageId === stage.id);
        const allMastered = stageQs.length > 0 && stageQs.every((q) => prog.masteredIds.includes(q.id));
        if (allMastered) {
          prog.completedStages[stage.id] = `${today} ${nowTime}`;
          const dup = day.completedStages.some((c) => c.packId === pack.id && c.stageId === stage.id);
          if (!dup) {
            day.completedStages.push({
              packId: pack.id,
              packTitle: pack.shortLabel,
              stageId: stage.id,
              stageTitle: stage.shortTab,
              time: nowTime
            });
          }
        }
      }
    } else {
      brokenCombo = this.state.town.comboStreak;
      this.state.town.comboStreak = 0;
      prog.masteredIds = prog.masteredIds.filter((id) => id !== question.id);

      if (existingMistake) {
        existingMistake.wrongCount = (existingMistake.wrongCount || 1) + 1;
        existingMistake.recoveryStreak = 0;
        existingMistake.chosenText = chosenText;
        existingMistake.lastWrongAt = `${today} ${nowTime}`;
        existingMistake.status = 'pending';
      } else {
        prog.mistakeLog.push({
          questionId: question.id,
          stageId: question.stageId,
          stageTitle: stage ? stage.shortTab : question.stageId,
          category: question.category,
          prompt: question.prompt,
          chosenText,
          correctText: question.options[question.answer],
          explanationZh: question.explanationZh,
          explanationEn: question.explanationEn,
          wrongCount: 1,
          recoveryStreak: 0,
          lastWrongAt: `${today} ${nowTime}`,
          status: 'pending'
        });
      }
    }

    this.save();
    return {
      unlockedFurniture,
      comboStreak: this.state.town.comboStreak,
      multiplierLabel,
      earnedBells,
      earnedStars,
      clearedMistake,
      recoveryProgress,
      spellCorrect,
      brokenCombo
    };
  }

  claimOralCoachBonus(questionId) {
    if (!questionId) return { granted: false, earnedStars: 0, earnedBells: 0 };
    const today = getHKTDateString();
    const day = this.#ensureDayEntry(today);
    if (day.oralBonusIds.includes(questionId)) {
      return { granted: false, earnedStars: 0, earnedBells: 0 };
    }
    day.oralBonusIds.push(questionId);
    day.oralSessions += 1;
    this.state.town.starTokens += 2;
    this.state.town.bells += 80;
    this.save();
    return { granted: true, earnedStars: 2, earnedBells: 80 };
  }

  buildAnonymousWeaknessReport(pack) {
    const today = getHKTDateString();
    const days = this.state.journal.days || {};
    const todayData = days[today] || { attempts: 0, correct: 0, oralSessions: 0 };
    const acc = todayData.attempts > 0 ? Math.round((todayData.correct / todayData.attempts) * 100) : 0;

    const packId = pack?.id || this.state.town.activePackId;
    const prog = this.getPackProgress(packId);
    const totalQs = Array.isArray(pack?.questions) ? pack.questions.length : 0;
    const masteredCount = (prog.masteredIds || []).length;
    const pending = this.getPendingMistakes(packId);

    const lines = [
      `📘 P6 English 3D Town 學習與弱點週報（${today} HKT｜匿名版）`,
      `單元：${pack?.title || packId}（已掌握 ${masteredCount}/${totalQs} 題）`,
      `今日戰績：作答 ${todayData.attempts} 題（答對率 ${acc}%）｜口試錄音／對練 ${todayData.oralSessions || 0} 次｜最高連擊 x${this.state.town.maxCombo || 0}`,
      ''
    ];

    if (pending.length === 0) {
      lines.push('✅ 目前本單元待清零錯題：0 題！可專注挑戰新題庫或 45 秒口試錄音。');
    } else {
      lines.push(`⚠️ 待清零錯題（共 ${pending.length} 題，需連對 2 次清零）：`);
      pending.slice(0, 8).forEach((m, idx) => {
        const streak = m.recoveryStreak || 0;
        lines.push(`${idx + 1}. [${m.stageTitle || m.stageId}] ${m.category || ''}（康復 ${streak}/2｜錯 ${m.wrongCount || 1} 次）`);
        lines.push(`   正解：${m.correctText}`);
      });
      if (pending.length > 8) {
        lines.push(`...其餘 ${pending.length - 8} 題請於遊戲內「📓 學習日記 ➔ 錯題時間軸」重溫。`);
      }
    }

    lines.push('');
    lines.push('🎯 建議下一步：先打開「🔥 一鍵特訓待溫習錯題」完成 2/2 康復清零，再針對 🆕 新題練習 45 秒口試錄音！');
    return lines.join('\n');
  }

  recordOralPractice(rewardBells = 120) {
    const day = this.#ensureDayEntry();
    day.oralSessions += 1;
    this.state.town.comboStreak += 1;
    this.state.town.maxCombo = Math.max(this.state.town.maxCombo, this.state.town.comboStreak);
    day.maxCombo = Math.max(day.maxCombo || 0, this.state.town.comboStreak);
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

  setDailyStamp(dateKey, stamp) {
    const day = this.#ensureDayEntry(dateKey);
    day.stamp = stamp;
    this.save();
  }

  setPlayerName(name) {
    const clean = (name || '').trim().slice(0, 20);
    this.state.profile.playerName = clean || 'Explorer';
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

  setActivePackId(packId) {
    this.state.town.activePackId = packId;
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

  resetAllSave() {
    this.adapter.clear();
    this.state = createDefaultState();
    this.save();
  }
}
