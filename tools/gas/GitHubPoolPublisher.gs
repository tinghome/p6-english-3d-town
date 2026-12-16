/**
 * P6 English 3D Town — Google Sheet -> GitHub Pages 靜態題庫自動發布器 (Option A: GitOps)
 *
 * 設計原則：
 * 1. 零密鑰硬編碼：GitHub Fine-grained PAT 與設定全部存於 Script Properties。
 * 2. 零私隱外洩：只同步匿名化純英文練習題 (questions[])，發布前自動掃描 PII_BLOCKLIST 與電郵格式。
 * 3. 無縫對接前端：保留 Pack JSON 的 stages、partFilters、oralDialogues、pocketCards 結構，只更新 questions[]。
 * 4. 支援排程自動化：可人手一按同步，亦可設定每週日早上由 Time-driven Trigger 自動推送。
 */

const POOL_HEADERS = [
  'Active',
  'Question_ID',
  'Stage',
  'Part_Group',
  'Part_Badge',
  'Category',
  'Prompt',
  'Opt_A',
  'Opt_B',
  'Opt_C',
  'Opt_D',
  'Answer',
  'Explanation_Zh',
  'Explanation_En',
  'Context_Passage',
  'Listening_Script',
  'Oral_Model_Answer',
  'Question_Mode'
];

const VALID_PART_GROUPS = ['LISTENING', 'GRAMMAR', 'WRITING', 'READING'];
const VALID_ANSWERS = ['A', 'B', 'C', 'D'];
const VALID_QUESTION_MODES = ['MC', 'SPELL', 'ORAL_READ'];

const POOL_CONFIGS = [
  {
    sheetName: 'Pool_SSPA',
    filePath: 'data/packs/p6-sspa-sprint-2026.json',
    idPrefix: 'SSPA',
    stagePrefix: 'S',
    validStages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7']
  },
  {
    sheetName: 'Pool_Interview',
    filePath: 'data/packs/s1-interview-mastery.json',
    idPrefix: 'INT',
    stagePrefix: 'INT_S',
    validStages: ['INT_S1', 'INT_S2', 'INT_S3', 'INT_S4', 'INT_S5', 'INT_S6', 'INT_S7']
  }
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🚀 3D英語小鎮題庫')
    .addItem('1️⃣ 初始化題庫分頁 (Pool_SSPA & Pool_Interview)', 'initQuestionPoolSheets')
    .addItem('2️⃣ 設定 GitHub Token 與私隱過濾詞', 'configureGitHubProperties')
    .addSeparator()
    .addItem('📥 從 GitHub 匯入現有題庫到 Sheet', 'pullExistingPacksFromGitHub')
    .addItem('🔄 轉換舊版 Questions 分頁至 Pool_SSPA', 'migrateLegacyQuestionsTab')
    .addSeparator()
    .addItem('🚀 立即同步題庫上 GitHub Pages', 'pushAllPoolsToGitHub')
    .addItem('⏰ 啟用每週日早上自動同步排程', 'installWeeklySundayTrigger')
    .addToUi();
}

/**
 * 1. 建立並格式化 Pool_SSPA 與 Pool_Interview 分頁
 */
function initQuestionPoolSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  POOL_CONFIGS.forEach((cfg) => ensurePoolSheet_(ss, cfg));
  notifyUser_(
    '初始化完成',
    '已建立並格式化 Pool_SSPA（小六呈分試）與 Pool_Interview（升中面試）分頁！\n' +
    '下一步請設定 GitHub Token，然後按「📥 從 GitHub 匯入現有題庫到 Sheet」。'
  );
}

/**
 * 2. 互動式設定 Script Properties（不會寫入任何程式碼或試算表儲存格）
 */
function configureGitHubProperties() {
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();

  const ownerRes = ui.prompt(
    'GitHub 帳戶名稱 (GITHUB_OWNER)',
    '請輸入 GitHub Owner（現值：' + (props.getProperty('GITHUB_OWNER') || 'tinghome') + '，留空沿用預設 tinghome）：',
    ui.ButtonSet.OK_CANCEL
  );
  if (ownerRes.getSelectedButton() !== ui.Button.OK) return;

  const repoRes = ui.prompt(
    'GitHub Repository 名稱 (GITHUB_REPO)',
    '請輸入 Repo 名稱（現值：' + (props.getProperty('GITHUB_REPO') || 'p6-english-3d-town') + '，留空沿用預設 p6-english-3d-town）：',
    ui.ButtonSet.OK_CANCEL
  );
  if (repoRes.getSelectedButton() !== ui.Button.OK) return;

  const branchRes = ui.prompt(
    'Git Branch (GITHUB_BRANCH)',
    '請輸入目標分支（現值：' + (props.getProperty('GITHUB_BRANCH') || 'main') + '，留空沿用預設 main）：',
    ui.ButtonSet.OK_CANCEL
  );
  if (branchRes.getSelectedButton() !== ui.Button.OK) return;

  const hasToken = Boolean(props.getProperty('GITHUB_TOKEN'));
  const tokenRes = ui.prompt(
    'GitHub Fine-grained PAT (GITHUB_TOKEN)',
    '請貼上只授權此單一 Repo (Contents: Read & Write) 的 Fine-grained Token' +
    (hasToken ? '（留空代表保留現有 Token）' : '') + '：',
    ui.ButtonSet.OK_CANCEL
  );
  if (tokenRes.getSelectedButton() !== ui.Button.OK) return;

  const blockRes = ui.prompt(
    '私隱防護過濾詞 (PII_BLOCKLIST)',
    '請輸入以逗號分隔的敏感詞（例如學生真實中英文名、學校名），發布前若題目出現即自動攔截' +
    '（現已設定 ' + parseBlocklist_(props.getProperty('PII_BLOCKLIST')).length + ' 個過濾詞；留空保留現狀）：',
    ui.ButtonSet.OK_CANCEL
  );
  if (blockRes.getSelectedButton() !== ui.Button.OK) return;

  const nextOwner = ownerRes.getResponseText().trim() || props.getProperty('GITHUB_OWNER') || 'tinghome';
  const nextRepo = repoRes.getResponseText().trim() || props.getProperty('GITHUB_REPO') || 'p6-english-3d-town';
  const nextBranch = branchRes.getResponseText().trim() || props.getProperty('GITHUB_BRANCH') || 'main';
  const nextToken = tokenRes.getResponseText().trim() || props.getProperty('GITHUB_TOKEN') || '';
  const nextBlocklist = blockRes.getResponseText().trim() || props.getProperty('PII_BLOCKLIST') || '';

  if (!nextToken) {
    notifyUser_('設定未完成', '尚未填寫 GITHUB_TOKEN，無法連接 GitHub API。');
    return;
  }

  props.setProperties({
    GITHUB_OWNER: nextOwner,
    GITHUB_REPO: nextRepo,
    GITHUB_BRANCH: nextBranch,
    GITHUB_TOKEN: nextToken,
    PII_BLOCKLIST: nextBlocklist
  });

  notifyUser_(
    '設定已安全儲存',
    '所有憑證與過濾詞已安全寫入 Apps Script PropertiesService。\n目標倉庫：' +
    nextOwner + '/' + nextRepo + ' (' + nextBranch + ')'
  );
}

/**
 * 3. 從 GitHub 拉取現有 JSON 題庫並匯入 Sheet（按 Question_ID 去重）
 */
function pullExistingPacksFromGitHub() {
  const cfg = getGitHubConfig_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const summary = [];

  POOL_CONFIGS.forEach((poolCfg) => {
    const sheet = ensurePoolSheet_(ss, poolCfg);
    const remote = fetchGitHubFile_(cfg, poolCfg.filePath);
    let pack;
    try {
      pack = JSON.parse(remote.text);
    } catch (e) {
      throw new Error('解析 GitHub 題庫 JSON 失敗 (' + poolCfg.filePath + '): ' + e.message);
    }
    const existingIds = getExistingQuestionIdSet_(sheet);
    const rowsToAppend = [];

    (pack.questions || []).forEach((q) => {
      const qid = String(q.id || '').trim();
      if (!qid || existingIds[qid]) return;
      existingIds[qid] = true;
      const opts = Array.isArray(q.options) ? q.options : ['', '', '', ''];
      rowsToAppend.push([
        true,
        qid,
        String(q.stageId || poolCfg.validStages[0]),
        String(q.partGroup || 'GRAMMAR'),
        String(q.partBadge || ''),
        String(q.category || ''),
        String(q.prompt || ''),
        String(opts[0] || ''),
        String(opts[1] || ''),
        String(opts[2] || ''),
        String(opts[3] || ''),
        VALID_ANSWERS[normalizeAnswerIdx_(q.answer)] || 'A',
        escapeSheetText_(q.explanationZh || ''),
        escapeSheetText_(q.explanationEn || ''),
        escapeSheetText_(q.contextPassage || ''),
        escapeSheetText_(q.listeningScript || ''),
        escapeSheetText_(q.oralModelAnswer || ''),
        normalizeQuestionMode_(q.questionMode)
      ]);
    });

    if (rowsToAppend.length > 0) {
      const startRow = getNextAppendRow_(sheet);
      sheet.getRange(startRow, 1, rowsToAppend.length, POOL_HEADERS.length).setValues(rowsToAppend);
      applySheetValidations_(sheet, poolCfg);
    }
    summary.push(poolCfg.sheetName + '：新匯入 ' + rowsToAppend.length + ' 題');
  });

  notifyUser_('匯入完成', summary.join('\n'));
}

/**
 * 4. 一次性轉換舊版 9 欄 Questions 分頁 -> Pool_SSPA
 */
function migrateLegacyQuestionsTab() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const legacySheet = ss.getSheetByName('Questions');
  if (!legacySheet || legacySheet.getLastRow() < 2) {
    notifyUser_('找不到舊題庫', '試算表內沒有包含題目的 Questions 分頁。');
    return;
  }

  const sspaCfg = POOL_CONFIGS[0];
  const targetSheet = ensurePoolSheet_(ss, sspaCfg);
  const existingIds = getExistingQuestionIdSet_(targetSheet);
  const data = legacySheet.getDataRange().getValues();
  const rowsToAppend = [];

  for (let i = 1; i < data.length; i++) {
    const r = data[i];
    const prompt = String(r[1] || '').trim();
    if (!prompt) continue;

    const qid = 'LEG_Q' + String(i).padStart(3, '0');
    if (existingIds[qid]) continue;

    const enRule = String(r[7] || '').trim();
    const zhExp = String(r[8] || '').trim();
    const stageId = inferSspaStage_(prompt + ' ' + enRule + ' ' + zhExp);
    const partGroup = stageId === 'S4' ? 'WRITING' : 'GRAMMAR';

    rowsToAppend.push([
      true,
      qid,
      stageId,
      partGroup,
      'Legacy • ' + stageId,
      enRule || 'Grammar Review',
      prompt,
      String(r[2] || ''),
      String(r[3] || ''),
      String(r[4] || ''),
      String(r[5] || ''),
      VALID_ANSWERS[normalizeAnswerIdx_(r[6])] || 'A',
      escapeSheetText_(zhExp),
      escapeSheetText_(enRule),
      '',
      '',
      '',
      'MC'
    ]);
  }

  if (rowsToAppend.length > 0) {
    const startRow = getNextAppendRow_(targetSheet);
    targetSheet.getRange(startRow, 1, rowsToAppend.length, POOL_HEADERS.length).setValues(rowsToAppend);
    applySheetValidations_(targetSheet, sspaCfg);
  }

  notifyUser_(
    '舊題庫轉換完成',
    '已從 Questions 分頁轉換 ' + rowsToAppend.length + ' 題至 Pool_SSPA。\n建議人工快速檢查 Stage 分關後再同步至 GitHub！'
  );
}

/**
 * 5. 驗證並推送 Pool_SSPA & Pool_Interview 上 GitHub Pages（可人手或 Trigger 執行）
 */
function pushAllPoolsToGitHub() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    throw new Error('另有同步程序正在執行，請稍後再試。');
  }

  try {
    const cfg = getGitHubConfig_();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const logs = [];

    POOL_CONFIGS.forEach((poolCfg) => {
      const sheet = ss.getSheetByName(poolCfg.sheetName);
      if (!sheet || sheet.getLastRow() < 2) {
        logs.push(poolCfg.sheetName + '：略過（分頁未建立或無資料）');
        return;
      }

      const nextQuestions = buildQuestionsFromSheet_(sheet, poolCfg, cfg.blocklist);
      if (nextQuestions.length === 0) {
        logs.push(poolCfg.sheetName + '：略過（沒有勾選 Active = TRUE 的有效題目）');
        return;
      }

      const remote = fetchGitHubFile_(cfg, poolCfg.filePath);
      let packObj;
      try {
        packObj = JSON.parse(remote.text);
      } catch (e) {
        throw new Error('解析 GitHub 題庫 JSON 失敗 (' + poolCfg.filePath + '): ' + e.message);
      }
      const balanceWarning = analyzePoolBalance_(nextQuestions, poolCfg.sheetName);

      const prevQuestionsJson = JSON.stringify(packObj.questions || []);
      const nextQuestionsJson = JSON.stringify(nextQuestions);

      if (prevQuestionsJson === nextQuestionsJson) {
        logs.push(poolCfg.sheetName + '：題庫與線上版本一致，無需重複 Commit（共 ' + nextQuestions.length + ' 題）');
        if (balanceWarning) logs.push(balanceWarning);
        return;
      }

      packObj.questions = nextQuestions;
      const updatedText = JSON.stringify(packObj, null, 2) + '\n';
      const commitMsg = 'chore(packs): sync ' + poolCfg.sheetName + ' (' + nextQuestions.length + ' questions)';
      putGitHubFile_(cfg, poolCfg.filePath, updatedText, remote.sha, commitMsg);
      logs.push(poolCfg.sheetName + '：已成功推送 ' + nextQuestions.length + ' 題並觸發 GitHub Pages 更新！');
      if (balanceWarning) logs.push(balanceWarning);
    });

    notifyUser_('GitHub 題庫同步報告', logs.join('\n'));
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/**
 * 6. 安裝每週日早上 07:00（依專案時區）自動同步 Trigger
 */
function installWeeklySundayTrigger() {
  ScriptApp.getProjectTriggers().forEach((tr) => {
    if (tr.getHandlerFunction() === 'pushAllPoolsToGitHub') {
      ScriptApp.deleteTrigger(tr);
    }
  });

  ScriptApp.newTrigger('pushAllPoolsToGitHub')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(7)
    .create();

  notifyUser_(
    '排程已啟用',
    '已設定每週日 07:00 自動執行 pushAllPoolsToGitHub。\n請確認「專案設定 ➔ 時區」已設為 Asia/Hong_Kong (GMT+8)。'
  );
}

// ==========================================
// 內部輔助函數 (Validation, PII Guard, GitHub REST API)
// ==========================================

function ensurePoolSheet_(ss, poolCfg) {
  let sheet = ss.getSheetByName(poolCfg.sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(poolCfg.sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(POOL_HEADERS);
  } else {
    sheet.getRange(1, 1, 1, POOL_HEADERS.length).setValues([POOL_HEADERS]);
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, POOL_HEADERS.length)
    .setFontWeight('bold')
    .setBackground('#264653')
    .setFontColor('#ffffff');
  applySheetValidations_(sheet, poolCfg);
  return sheet;
}

function getNextAppendRow_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 2;
  const rows = sheet.getRange(2, 2, lastRow - 1, 6).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    const qid = String(rows[i][0] || '').trim();
    const prompt = String(rows[i][5] || '').trim();
    if (qid !== '' || prompt !== '') {
      return i + 3;
    }
  }
  return 2;
}

function applySheetValidations_(sheet, poolCfg) {
  const lastContentRow = getNextAppendRow_(sheet) - 1;
  const targetLastRow = Math.min(sheet.getMaxRows(), Math.max(lastContentRow + 50, 120));
  if (targetLastRow < 2) return;
  const numRows = targetLastRow - 1;
  const checkboxRule = SpreadsheetApp.newDataValidation().requireCheckbox().build();
  const stageRule = SpreadsheetApp.newDataValidation().requireValueInList(poolCfg.validStages, true).build();
  const partRule = SpreadsheetApp.newDataValidation().requireValueInList(VALID_PART_GROUPS, true).build();
  const ansRule = SpreadsheetApp.newDataValidation().requireValueInList(VALID_ANSWERS, true).build();
  const modeRule = SpreadsheetApp.newDataValidation().requireValueInList(VALID_QUESTION_MODES, true).build();

  sheet.getRange(2, 1, numRows, 1).setDataValidation(checkboxRule);
  sheet.getRange(2, 3, numRows, 1).setDataValidation(stageRule);
  sheet.getRange(2, 4, numRows, 1).setDataValidation(partRule);
  sheet.getRange(2, 12, numRows, 1).setDataValidation(ansRule);
  sheet.getRange(2, 18, numRows, 1).setDataValidation(modeRule);
}

function getExistingQuestionIdSet_(sheet) {
  const map = {};
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return map;
  const ids = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    const id = String(ids[i][0] || '').trim();
    if (id) map[id] = true;
  }
  return map;
}

function buildQuestionsFromSheet_(sheet, poolCfg, blocklist) {
  const values = sheet.getDataRange().getValues();
  const questions = [];
  const seenIds = {};
  const generatedDates = {};

  for (let r = 1; r < values.length; r++) {
    const rowNum = r + 1;
    const row = values[r];

    // Active checkbox: blank defaults to skipped once sheet uses checkboxes, TRUE runs
    const isActive = row[0] === true || String(row[0]).trim().toUpperCase() === 'TRUE';
    if (!isActive) continue;

    const prompt = String(row[6] || '').trim();
    if (!prompt) continue;

    let qid = String(row[1] || '').trim();
    if (!qid) {
      const dateTag = Utilities.formatDate(new Date(), 'GMT+8', 'yyyyMMdd');
      generatedDates[dateTag] = (generatedDates[dateTag] || 0) + 1;
      qid = poolCfg.idPrefix + '_' + dateTag + '_' + String(generatedDates[dateTag]).padStart(2, '0');
      sheet.getRange(rowNum, 2).setValue(qid);
    }

    if (seenIds[qid]) {
      throw new Error(poolCfg.sheetName + ' 第 ' + rowNum + ' 行發現重複 Question_ID：' + qid);
    }
    seenIds[qid] = true;

    const stageId = normalizeStageId_(row[2], poolCfg);
    if (!stageId) {
      throw new Error(
        poolCfg.sheetName + ' 第 ' + rowNum + ' 行 Stage 無效（須為 ' + poolCfg.validStages.join('/') + '）'
      );
    }

    const rawPart = String(row[3] || 'GRAMMAR').trim().toUpperCase();
    const partGroup = VALID_PART_GROUPS.indexOf(rawPart) !== -1 ? rawPart : 'GRAMMAR';
    const partBadge = String(row[4] || (partGroup + ' • Drill')).trim();
    const category = String(row[5] || 'Weekly Practice').trim();

    const options = [
      String(row[7] !== undefined ? row[7] : '').trim(),
      String(row[8] !== undefined ? row[8] : '').trim(),
      String(row[9] !== undefined ? row[9] : '').trim(),
      String(row[10] !== undefined ? row[10] : '').trim()
    ];
    if (options.some((o) => !o)) {
      throw new Error(poolCfg.sheetName + ' 第 ' + rowNum + ' 行 Opt_A–Opt_D 不可留空！');
    }
    const seenOpts = {};
    for (let i = 0; i < options.length; i++) {
      const normOpt = options[i].toLowerCase().replace(/\s+/g, ' ');
      if (seenOpts[normOpt]) {
        throw new Error(
          poolCfg.sheetName + ' 第 ' + rowNum + ' 行 Opt_A–Opt_D 出現重複選項文字：「' + options[i] + '」，請修正後再同步！'
        );
      }
      seenOpts[normOpt] = true;
    }

    const answer = parseStrictAnswerIdx_(row[11], poolCfg.sheetName, rowNum);
    const explanationZh = String(row[12] || '').trim();
    const explanationEn = String(row[13] || '').trim();
    const contextPassage = String(row[14] || '').trim();
    const listeningScript = String(row[15] || '').trim();
    const oralModelAnswer = String(row[16] || '').trim();
    const questionMode = normalizeQuestionMode_(row[17]);

    if (!explanationZh) {
      throw new Error(poolCfg.sheetName + ' 第 ' + rowNum + ' 行缺少 Explanation_Zh 中文解析！');
    }
    if ((stageId === 'S7' || stageId === 'INT_S7' || partGroup === 'LISTENING') && !listeningScript) {
      throw new Error(
        poolCfg.sheetName + ' 第 ' + rowNum + ' 行屬於聆聽題 (' + stageId + ' / LISTENING)，必須填寫 Listening_Script 朗讀稿！'
      );
    }

    const piiHit = findPiiViolation_(
      [qid, partBadge, category, prompt, options.join(' '), explanationZh, explanationEn, contextPassage, listeningScript, oralModelAnswer],
      blocklist
    );
    if (piiHit) {
      throw new Error(
        '安全攔截：' + poolCfg.sheetName + ' 第 ' + rowNum + ' 行包含敏感詞／電郵（「' + piiHit + '」），已終止推送至公開 GitHub！'
      );
    }

    const qObj = {
      id: qid,
      stageId: stageId,
      partGroup: partGroup,
      partBadge: partBadge,
      category: category,
      questionMode: questionMode,
      prompt: prompt,
      options: options,
      answer: answer,
      explanationZh: explanationZh,
      explanationEn: explanationEn
    };
    if (contextPassage) qObj.contextPassage = contextPassage;
    if (listeningScript) qObj.listeningScript = listeningScript;
    if (oralModelAnswer) qObj.oralModelAnswer = oralModelAnswer;

    questions.push(qObj);
  }

  return questions;
}

function normalizeQuestionMode_(rawVal) {
  const mode = String(rawVal === undefined || rawVal === null ? '' : rawVal).trim().toUpperCase();
  return VALID_QUESTION_MODES.indexOf(mode) !== -1 ? mode : 'MC';
}

function analyzePoolBalance_(questions, sheetName) {
  if (!Array.isArray(questions) || questions.length === 0) return '';
  const counts = [0, 0, 0, 0];
  let strictLongest = 0;
  questions.forEach((q) => {
    counts[q.answer] = (counts[q.answer] || 0) + 1;
    const clen = String(q.options[q.answer] || '').length;
    const maxOther = Math.max.apply(null, q.options.filter((_, idx) => idx !== q.answer).map((o) => String(o || '').length));
    if (clen > maxOther) strictLongest += 1;
  });
  const pctLongest = Math.round((strictLongest / questions.length) * 100);
  const skew = Math.max.apply(null, counts) - Math.min.apply(null, counts);
  const warnings = [];
  if (pctLongest > 35) {
    warnings.push('正解最長比例偏高 (' + pctLongest + '%，建議 <= 30%)');
  }
  if (skew > Math.max(4, Math.ceil(questions.length * 0.25))) {
    warnings.push('A/B/C/D 分布不均 [' + counts.join('/') + ']');
  }
  return warnings.length > 0 ? '⚠️ ' + sheetName + ' 命題平衡提醒：' + warnings.join('；') : '';
}

function escapeSheetText_(val) {
  const s = String(val === undefined || val === null ? '' : val);
  return s.charAt(0) === "'" ? "'" + s : s;
}

function normalizeStageId_(rawVal, poolCfg) {
  const s = String(rawVal || '').trim().toUpperCase();
  if (poolCfg.validStages.indexOf(s) !== -1) return s;
  const m = s.match(/^(?:INT_)?S?([1-7])$/);
  if (m) return poolCfg.stagePrefix + m[1];
  return '';
}

function parseStrictAnswerIdx_(rawVal, sheetName, rowNum) {
  if (typeof rawVal === 'number' && !isNaN(rawVal) && Number.isInteger(rawVal) && rawVal >= 0 && rawVal <= 3) {
    return rawVal;
  }
  const str = String(rawVal === undefined || rawVal === null ? '' : rawVal).trim().toUpperCase();
  if (str === 'A' || str === '0') return 0;
  if (str === 'B' || str === '1') return 1;
  if (str === 'C' || str === '2') return 2;
  if (str === 'D' || str === '3') return 3;
  throw new Error(sheetName + ' 第 ' + rowNum + ' 行 Answer 無效（必須為 A、B、C 或 D）！');
}

function normalizeAnswerIdx_(rawVal) {
  if (typeof rawVal === 'number' && !isNaN(rawVal)) {
    return rawVal >= 0 && rawVal <= 3 ? Math.floor(rawVal) : 0;
  }
  const str = String(rawVal === undefined || rawVal === null ? '' : rawVal).trim().toUpperCase();
  if (str === 'A') return 0;
  if (str === 'B') return 1;
  if (str === 'C') return 2;
  if (str === 'D') return 3;
  const n = parseInt(str, 10);
  return !isNaN(n) && n >= 0 && n <= 3 ? n : 0;
}

function inferSspaStage_(text) {
  const t = String(text || '').toLowerCase();
  if (/\blistening\b|radio broadcast|announcement|listening_script/.test(t)) return 'S7';
  if (/christmas carol|scrooge|cratchit|reading comprehension|according to the (?:story|passage)/.test(t)) return 'S6';
  if (/proofread|mistake|uncountable|so much|so many|look forward to|prevent\b.*\bfrom|double verb/.test(t)) return 'S4';
  if (/relative clause|conditional|\bunless\b|if\s+i\s+were|second conditional|first conditional|delete\s+['"]?there['"]?|where\s+vs\s+which/.test(t)) return 'S5';
  if (/\bso far\b|present perfect|past participle|bare infinitive|\b(?:made|saw|heard|watched|let)\s+\w+\s+[a-z]+|irregular verb/.test(t)) return 'S3';
  if (/preposition|popular with|excited about|congratulate|complain to|by hand|in time|on purpose|word form|adverb|adjective|-ly\b|abstract noun|bravery|gratitude/.test(t)) return 'S2';
  return 'S1';
}

function parseBlocklist_(rawStr) {
  return String(rawStr || '')
    .split(/[,，\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
}

function findPiiViolation_(fields, blocklist) {
  const joined = fields.join('\n');
  const emailMatch = joined.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (emailMatch) return emailMatch[0];

  const hkPhoneMatch = joined.match(/\+852[-\s]?\d{4}[-\s]?\d{4}/);
  if (hkPhoneMatch) return hkPhoneMatch[0];

  const lower = joined.toLowerCase();
  for (let i = 0; i < blocklist.length; i++) {
    const term = blocklist[i];
    if (term && lower.indexOf(term.toLowerCase()) !== -1) {
      return term;
    }
  }
  return '';
}

function getGitHubConfig_() {
  const props = PropertiesService.getScriptProperties();
  const token = (props.getProperty('GITHUB_TOKEN') || '').trim();
  const owner = (props.getProperty('GITHUB_OWNER') || 'tinghome').trim();
  const repo = (props.getProperty('GITHUB_REPO') || 'p6-english-3d-town').trim();
  const branch = (props.getProperty('GITHUB_BRANCH') || 'main').trim();
  const blocklist = parseBlocklist_(props.getProperty('PII_BLOCKLIST'));

  if (!token) {
    throw new Error('未設定 GITHUB_TOKEN！請先執行選單「2️⃣ 設定 GitHub Token 與私隱過濾詞」。');
  }
  return { token, owner, repo, branch, blocklist };
}

function fetchGitHubFile_(cfg, filePath) {
  const url =
    'https://api.github.com/repos/' +
    encodeURIComponent(cfg.owner) + '/' +
    encodeURIComponent(cfg.repo) + '/contents/' +
    filePath + '?ref=' + encodeURIComponent(cfg.branch);

  const res = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + cfg.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'GAS-P6-English-3D-Town-Publisher'
    }
  });

  const code = res.getResponseCode();
  const bodyText = res.getContentText();
  if (code !== 200) {
    throw new Error('讀取 GitHub 檔案失敗 (' + filePath + ', HTTP ' + code + '): ' + bodyText);
  }

  const payload = JSON.parse(bodyText);
  let rawContent = payload.content;
  if (!rawContent && payload.sha) {
    const blobUrl =
      'https://api.github.com/repos/' +
      encodeURIComponent(cfg.owner) + '/' +
      encodeURIComponent(cfg.repo) + '/git/blobs/' +
      encodeURIComponent(payload.sha);
    const blobRes = UrlFetchApp.fetch(blobUrl, {
      method: 'get',
      muteHttpExceptions: true,
      headers: {
        Authorization: 'Bearer ' + cfg.token,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'GAS-P6-English-3D-Town-Publisher'
      }
    });
    const blobCode = blobRes.getResponseCode();
    const blobText = blobRes.getContentText();
    if (blobCode !== 200) {
      throw new Error('讀取 GitHub Blob 失敗 (' + filePath + ', HTTP ' + blobCode + '): ' + blobText);
    }
    const blobPayload = JSON.parse(blobText);
    rawContent = blobPayload.content;
  }
  const cleanB64 = String(rawContent || '').replace(/\s+/g, '');
  const decodedText = Utilities.newBlob(Utilities.base64Decode(cleanB64)).getDataAsString('UTF-8');
  return { sha: payload.sha, text: decodedText };
}

function putGitHubFile_(cfg, filePath, contentText, sha, commitMessage) {
  const url =
    'https://api.github.com/repos/' +
    encodeURIComponent(cfg.owner) + '/' +
    encodeURIComponent(cfg.repo) + '/contents/' +
    filePath;

  const res = UrlFetchApp.fetch(url, {
    method: 'put',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + cfg.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'GAS-P6-English-3D-Town-Publisher'
    },
    payload: JSON.stringify({
      message: commitMessage,
      content: Utilities.base64Encode(contentText, Utilities.Charset.UTF_8),
      sha: sha,
      branch: cfg.branch
    })
  });

  const code = res.getResponseCode();
  if (code !== 200 && code !== 201) {
    throw new Error('推送 GitHub 檔案失敗 (' + filePath + ', HTTP ' + code + '): ' + res.getContentText());
  }
}

function notifyUser_(title, message) {
  Logger.log('[' + title + '] ' + message);
  try {
    SpreadsheetApp.getUi().alert(title, message, SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (e) {
    // Headless time-driven trigger context has no UI
  }
}
