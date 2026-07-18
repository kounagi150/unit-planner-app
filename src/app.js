let catalog;

let completed = /* 初期状態はまっさら。下の旧サンプルは参照用に残す。 
  { code: "CAREER001", name: "イノベーションの志", credits: 2, yearTerm: "1年前期", categoryId: "foundation", bucket: "required" },
  { code: "BIZ1001", name: "ビジネス入門", credits: 2, yearTerm: "1年前期", categoryId: "foundation", bucket: "required" },
  { code: "CAREER201", name: "キャリアデザインI", credits: 1, yearTerm: "2年前期", categoryId: "foundation", bucket: "required" },
  { code: "ENG1001", name: "英語コア・スキルズI", credits: 2, yearTerm: "1年前期", categoryId: "foundation", bucket: "required" },
  { code: "MATH1001", name: "数学基礎", credits: 2, yearTerm: "1年後期", categoryId: "foundation", bucket: "required" },
  { code: "SOC1001", name: "eスポーツ", credits: 2, yearTerm: "1年前期", categoryId: "foundation", bucket: "choiceRequired", choiceGroupId: "social-understanding" },
  { code: "STUDY1001", name: "スタディスキル", credits: 2, yearTerm: "1年前期", categoryId: "foundation", bucket: "required" },
  { code: "MGT1001", name: "マネジメント（経営学基礎）", credits: 2, yearTerm: "1年前期", categoryId: "professional", bucket: "required" },
  { code: "MKT1001", name: "マーケティング基礎", credits: 2, yearTerm: "1年前期", categoryId: "professional", bucket: "required" },
  { code: "ACC1001", name: "アカウンティング入門", credits: 2, yearTerm: "1年後期", categoryId: "professional", bucket: "required" },
  { code: "LAW1001", name: "企業法務基礎", credits: 2, yearTerm: "1年後期", categoryId: "professional", bucket: "required" },
  { code: "ICT1001", name: "ICT入門", credits: 2, yearTerm: "1年前期", categoryId: "professional", bucket: "required" },
  { code: "CS1001", name: "プログラミング基礎実習", credits: 2, yearTerm: "1年前期", categoryId: "professional", bucket: "required" },
  { code: "PROTO1001", name: "プロトタイピング実習", credits: 2, yearTerm: "1年後期", categoryId: "professional", bucket: "required" },
  { code: "PROJ1001", name: "プロジェクト入門", credits: 2, yearTerm: "1年後期", categoryId: "professional", bucket: "required" },
  { code: "UX1001", name: "インタラクションデザイン入門", credits: 2, yearTerm: "1年後期", categoryId: "professional", bucket: "choiceRequired", choiceGroupId: "ict-core" },
  { code: "NET1001", name: "ネットワーク技術", credits: 2, yearTerm: "1年後期", categoryId: "professional", bucket: "choiceRequired", choiceGroupId: "ict-core" },
  { code: "MGT2001", name: "組織行動論", credits: 2, yearTerm: "2年前期", categoryId: "professional", bucket: "choiceRequired", choiceGroupId: "management" },
  { code: "ACC2001", name: "アカウンティング応用", credits: 2, yearTerm: "2年前期", categoryId: "professional", bucket: "choiceRequired", choiceGroupId: "management" },
  { code: "INFRA2001", name: "ネットワーク構築I", credits: 2, yearTerm: "2年前期", categoryId: "professional", bucket: "choiceRequired", choiceGroupId: "ict-core" },
  { code: "CULT2001", name: "日本文化", credits: 2, yearTerm: "2年前期", categoryId: "development", bucket: "choiceRequired", choiceGroupId: "multicultural" },
  { code: "CULT2002", name: "多文化理解", credits: 2, yearTerm: "2年後期", categoryId: "development", bucket: "choiceRequired", choiceGroupId: "multicultural" },
  { code: "ENGPRA1A", name: "ビジネス英語実習Ia", credits: 1, yearTerm: "1年前期", categoryId: "development", bucket: "required" },
  { code: "ENGPRA1B", name: "ビジネス英語実習Ib", credits: 1, yearTerm: "1年前期", categoryId: "development", bucket: "required" },
  { code: "CAP3001", name: "基礎プロジェクトI", credits: 2, yearTerm: "2年前期", categoryId: "capstone", bucket: "required" }
*/ [];

let planned = [];
let registrationPeriod = { year: "1年", term: "前期" };
const STORAGE_KEY = "unit-planner-2025-state-v1";

let detailTarget = "professional";

const bucketLabels = {
  required: "必修",
  choiceRequired: "選択必修",
  elective: "選択"
};

const priorityNotes = {
  foundation: "1-2年次配当が中心。未充足なら次の履修登録で優先。",
  professional: "卒業要件82単位と大きい中核分野。情報通信技術・経営の選択必修も同時に確認。",
  development: "3-4年次に偏る科目があるため、国際コミュニケーション系は早めに候補化。",
  capstone: "前提科目の連鎖があるため、基礎プロジェクトから順に遅らせない。",
  "social-understanding": "基礎科目の選択必修。2年次までに4単位を目安に確保。",
  management: "10単位必要。経営系は候補が多いが後回しにすると専門単位も不足しやすい。",
  "ict-core": "8単位必要。2年前期以降の専門履修の土台になるため優先度高。",
  "ict-practice": "2単位必要。実習系は開講期が限られるので早めに1科目を確保。",
  "global-communication": "4単位必要。3年後期以降の英語系科目を計画に入れる。",
  multicultural: "6単位必要。2年次から積み上げると展開科目20単位も満たしやすい。",
  "industry-global": "2単位必要。4年次配当もあるため、3年後期の候補を逃さない。"
};

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function saveLocalState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed, planned, registrationPeriod }));
  } catch {
    // Private browsing or browser settings can disable local persistence.
  }
}

function restoreLocalState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved || typeof saved !== "object") return;
    const savedCompleted = Array.isArray(saved.completed) ? saved.completed : [];
    const savedPlanned = Array.isArray(saved.planned) ? saved.planned : [];
    const completedCodes = new Set();
    completed = savedCompleted.filter((course) => course?.code && !completedCodes.has(course.code) && completedCodes.add(course.code));
    planned = savedPlanned.filter((course) => course?.code && !completedCodes.has(course.code) && !planned.some((item) => item.code === course.code));
    if (["1年", "2年", "3年", "4年"].includes(saved.registrationPeriod?.year) && ["前期", "後期"].includes(saved.registrationPeriod?.term)) {
      registrationPeriod = saved.registrationPeriod;
    }
  } catch {
    completed = [];
    planned = [];
  }
}

function sumCredits(courses, predicate) {
  return courses.filter(predicate).reduce((sum, course) => sum + course.credits, 0);
}

function getRequirementItems(state) {
  return [...state.categories, ...state.choiceGroups];
}

function computeState(includePlanned = false) {
  const source = includePlanned ? [...completed, ...planned] : completed;
  const bucketProgress = catalog.graduation.requirementBuckets.map((bucket) => ({
    ...bucket,
    earnedCredits: sumCredits(source, (course) => course.bucket === bucket.id)
  }));
  const categories = catalog.graduation.categoryRequirements.map((category) => ({
    ...category,
    earnedCredits: sumCredits(source, (course) => course.categoryId === category.id)
  }));
  const choiceGroups = catalog.graduation.choiceRequiredGroups.map((group) => ({
    ...group,
    earnedCredits: sumCredits(source, (course) => course.choiceGroupId === group.id)
  }));
  const totalEarned = bucketProgress.reduce((sum, bucket) => sum + bucket.earnedCredits, 0);
  return {
    totalEarned,
    remaining: Math.max(catalog.graduation.totalCredits - totalEarned, 0),
    progress: totalEarned / catalog.graduation.totalCredits,
    bucketProgress,
    categories,
    choiceGroups
  };
}

function badge(text, kind = "default") {
  return `<span class="badge ${kind}">${text}</span>`;
}

function missingCredits(item) {
  return Math.max(item.requiredCredits - item.earnedCredits, 0);
}

function progressRow(item, tone = "accent") {
  const percent = clamp((item.earnedCredits / item.requiredCredits) * 100, 0, 100);
  const missing = missingCredits(item);
  const selected = detailTarget === item.id ? "selected" : "";
  return `
    <button class="progress-row ${selected}" data-detail="${item.id}">
      <div class="row-main">
        <div>
          <div class="row-title">${item.symbol ? `${item.symbol} ` : ""}${item.label}</div>
          <div class="row-note">${missing === 0 ? "要件充足" : `あと ${missing} 単位`}</div>
        </div>
        <strong>${item.earnedCredits} / ${item.requiredCredits}</strong>
      </div>
      <div class="progress-track" aria-label="${item.label} ${percent.toFixed(1)}%">
        <div class="progress-fill ${tone}" style="width:${percent}%"></div>
      </div>
    </button>
  `;
}

function courseMatchesTarget(course, targetId) {
  return course.categoryId === targetId || course.choiceGroupId === targetId;
}

function registeredStatus(code) {
  if (completed.some((course) => course.code === code)) return "completed";
  if (planned.some((course) => course.code === code)) return "planned";
  return null;
}

function compactCourse(course, action = "") {
  const group = course.choiceGroupId
    ? catalog.graduation.choiceRequiredGroups.find((item) => item.id === course.choiceGroupId)
    : null;
  return `
    <div class="course-chip-row">
      <div>
        <strong>${course.name}</strong>
        <span>${course.yearTerm} · ${bucketLabels[course.bucket]}${group ? ` · ${group.symbol}` : ""}</span>
      </div>
      <div class="course-chip-actions">
        <span>${course.credits}単位</span>
        ${action}
      </div>
    </div>
  `;
}

function detailPanel(current, simulated) {
  const item = getRequirementItems(simulated).find((entry) => entry.id === detailTarget) ?? simulated.categories[0];
  const currentItem = getRequirementItems(current).find((entry) => entry.id === item.id) ?? item;
  const completedItems = completed.filter((course) => courseMatchesTarget(course, item.id));
  const plannedItems = planned.filter((course) => courseMatchesTarget(course, item.id));
  const usedCodes = new Set([...completed, ...planned].map((course) => course.code));
  const candidates = catalog.courses
    .filter((course) => courseMatchesTarget(course, item.id) && !usedCodes.has(course.code))
    .slice(0, 6);
  const afterMissing = missingCredits(item);
  const currentMissing = missingCredits(currentItem);
  const urgency = afterMissing === 0 ? "ok" : afterMissing >= 8 ? "high" : "medium";

  return `
    <aside class="detail-card">
      <div class="detail-head">
        <div>
          <h3>${item.symbol ? `${item.symbol} ` : ""}${item.label}</h3>
          <p>${priorityNotes[item.id] ?? "不足単位と候補科目を確認してください。"}</p>
        </div>
        ${badge(urgency === "ok" ? "充足見込み" : urgency === "high" ? "早めに取得" : "要確認", urgency)}
      </div>
      <div class="detail-stats">
        <div><span>現在不足</span><strong>${currentMissing}</strong><small>単位</small></div>
        <div><span>予定反映後</span><strong>${afterMissing}</strong><small>単位</small></div>
      </div>
      <div class="detail-columns">
        <div class="detail-section">
          <h4>今まで取得できた授業</h4>
          ${completedItems.length ? completedItems.map((course) => compactCourse(course)).join("") : `<p class="empty-small">この分野の取得済み授業は未登録です。</p>`}
        </div>
        <div class="detail-section">
          <h4>これから効く予定・候補</h4>
          ${plannedItems.length ? plannedItems.map((course) => compactCourse(course, `<button class="icon-button" data-remove-planned="${planned.indexOf(course)}" aria-label="${course.name}を削除">×</button>`)).join("") : `<p class="empty-small">この分野の予定科目はまだありません。</p>`}
          <div class="candidate-list">
            ${candidates.length ? candidates.map((course) => compactCourse(course, `<button class="mini-add" data-quick-add="${course.code}" data-status="planned">予定</button>`)).join("") : `<p class="empty-small">候補科目はすべて登録済みです。</p>`}
          </div>
        </div>
      </div>
    </aside>
  `;
}

function priorityCards(current) {
  return getRequirementItems(current)
    .map((item) => ({ ...item, missing: missingCredits(item) }))
    .filter((item) => item.missing > 0)
    .sort((a, b) => b.missing - a.missing)
    .slice(0, 4)
    .map((item) => `
      <button class="priority-card" data-detail="${item.id}">
        <span>${item.symbol ? `${item.symbol} ` : ""}${item.label}</span>
        <strong>あと ${item.missing} 単位</strong>
        <small>${priorityNotes[item.id]}</small>
      </button>
    `)
    .join("");
}

function courseRow(course) {
  const group = course.choiceGroupId
    ? catalog.graduation.choiceRequiredGroups.find((item) => item.id === course.choiceGroupId)
    : null;
  return `
    <tr>
      <td><strong>${course.code}</strong></td>
      <td>${course.name}</td>
      <td>${badge(bucketLabels[course.bucket], course.bucket)}</td>
      <td>${course.credits}</td>
      <td>${course.yearTerm}</td>
      <td>${group ? `${group.symbol} ${group.label}` : "直接充当"}</td>
    </tr>
  `;
}

function courseAction(course) {
  const status = registeredStatus(course.code);
  if (status === "completed") {
    return `<div class="row-actions">${badge("取得済み", "completed")}<button class="table-action cancel-action" data-cancel="${course.code}" aria-label="${course.name}の取得済み登録を取り消し">取り消し</button></div>`;
  }
  if (status === "planned") {
    return `<div class="row-actions"><button class="table-action promote-action" data-promote="${course.code}" aria-label="${course.name}を取得済みに変更">取得に変更</button><button class="table-action cancel-action" data-cancel="${course.code}" aria-label="${course.name}の履修予定を取り消し">取り消し</button></div>`;
  }
  return `<div class="row-actions">
    <button class="table-action" data-quick-add="${course.code}" data-status="completed" aria-label="${course.name}を取得済みに登録">取得</button>
    <button class="table-action planned-action" data-quick-add="${course.code}" data-status="planned" aria-label="${course.name}を履修予定に登録">予定</button>
  </div>`;
}

function courseAvailableInPeriod(course, year, term) {
  const exactPeriod = `${year}${term}`;
  if (course.yearTerm === exactPeriod) return true;
  const range = course.yearTerm.match(/^(\d)年-(\d)年$/);
  return Boolean(range && Number(year[0]) >= Number(range[1]) && Number(year[0]) <= Number(range[2]));
}

function registrationBoard() {
  const courses = catalog.courses.filter((course) => courseAvailableInPeriod(course, registrationPeriod.year, registrationPeriod.term));
  if (!courses.length) return `<div class="empty">${registrationPeriod.year}${registrationPeriod.term}に登録できる科目はありません。</div>`;
  return catalog.graduation.categoryRequirements
    .map((category) => {
      const categoryCourses = courses.filter((course) => course.categoryId === category.id);
      if (!categoryCourses.length) return "";
      return `
        <div class="registration-group">
          <h3>${category.label}</h3>
          ${categoryCourses.map((course) => {
            const group = course.choiceGroupId
              ? catalog.graduation.choiceRequiredGroups.find((item) => item.id === course.choiceGroupId)
              : null;
            return `
              <div class="registration-result">
                <div>
                  <strong>${course.name}</strong>
                  <span>${course.credits}単位 · ${bucketLabels[course.bucket]}${group ? ` · ${group.symbol} ${group.label}` : ""}</span>
                </div>
                ${courseAction(course)}
              </div>
            `;
          }).join("")}
        </div>
      `;
    })
    .join("");
}

function updateMasterRows(query = "", filter = "all") {
  const normalized = query.trim().toLowerCase();
  const rows = catalog.courses.filter((course) => {
    const matchesQuery = !normalized || `${course.code} ${course.name}`.toLowerCase().includes(normalized);
    return matchesQuery && (filter === "all" || course.bucket === filter);
  });
  document.querySelector("#courseRows").innerHTML = rows.map(courseRow).join("") || `<tr><td colspan="6">一致する科目がありません。</td></tr>`;
}

function registeredRow(course, index, status) {
  const group = course.choiceGroupId
    ? catalog.graduation.choiceRequiredGroups.find((item) => item.id === course.choiceGroupId)
    : null;
  const removeAttribute = status === "completed" ? `data-remove-completed="${index}"` : `data-remove-planned="${index}"`;
  const promoteAction = status === "planned"
    ? `<button class="table-action promote-action" data-promote="${course.code}" aria-label="${course.name}を取得済みに変更">取得に変更</button>`
    : "";
  return `
    <div class="plan-row">
      <div>
        <strong>${course.name}</strong>
        <span>${course.yearTerm} · ${course.code} · ${bucketLabels[course.bucket]}${group ? ` · ${group.symbol}` : ""}</span>
      </div>
      <div class="plan-actions">
        <span>${course.credits}単位</span>
        ${promoteAction}
        <button class="icon-button" ${removeAttribute} aria-label="${course.name}を削除">×</button>
      </div>
    </div>
  `;
}

function groupedRows(courses, status) {
  if (!courses.length) return `<div class="empty">まだ登録されていません。</div>`;
  const groups = new Map();
  courses.forEach((course, index) => {
    if (!groups.has(course.yearTerm)) groups.set(course.yearTerm, []);
    groups.get(course.yearTerm).push({ course, index });
  });
  return [...groups.entries()].map(([yearTerm, entries]) => `
    <div class="term-group">
      <h3>${yearTerm}</h3>
      ${entries.map(({ course, index }) => registeredRow(course, index, status)).join("")}
    </div>
  `).join("");
}

function render() {
  const current = computeState(false);
  const simulated = computeState(true);
  const delta = current.remaining - simulated.remaining;
  const circumference = 2 * Math.PI * 54;
  const dash = circumference * current.progress;

  document.querySelector("#app").innerHTML = `
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">単</div>
        <div>
          <h1>単位プランナー</h1>
          <p>2025年度以降入学者用 · 学生便覧ベース</p>
        </div>
      </div>
      <div class="header-actions">
        ${badge("2025年度入学者", "outline")}
        ${badge("このブラウザに自動保存", "outline")}
      </div>
    </header>

    <main class="shell">
      <section class="summary-panel">
        <div class="panel-heading">
          <h2>卒業要件サマリー</h2>
          <span>総単位</span>
        </div>
        <div class="metrics">
          <div><span>必要</span><strong>${catalog.graduation.totalCredits}</strong><small>単位</small></div>
          <div><span>取得済み</span><strong class="accent-text">${current.totalEarned}</strong><small>単位</small></div>
          <div><span>残り</span><strong class="danger-text">${current.remaining}</strong><small>単位</small></div>
        </div>
        <div class="donut" style="--dash:${dash}; --circ:${circumference}">
          <svg viewBox="0 0 128 128" role="img" aria-label="卒業要件進捗 ${(current.progress * 100).toFixed(1)}%">
            <circle cx="64" cy="64" r="54"></circle>
            <circle class="donut-value" cx="64" cy="64" r="54"></circle>
          </svg>
          <div>
            <strong>${(current.progress * 100).toFixed(1)}%</strong>
            <span>${current.totalEarned} / ${catalog.graduation.totalCredits} 単位</span>
          </div>
        </div>
        <div class="priority-block">
          <h3>早めに確認する分野</h3>
          ${priorityCards(current)}
        </div>
        <p class="source-note">PDF p.36 の2025年度以降入学者「卒業要件単位数」を参照。必修74・選択必修36・選択18。</p>
      </section>

      <section class="requirements-panel">
        <div class="panel-heading">
          <h2>分野別 要件進捗</h2>
          <span>クリックで詳細</span>
        </div>
        <div class="tabs" aria-label="進捗の種類">
          <button class="tab active">科目区分</button>
          <button class="tab">選択必修群</button>
        </div>
        <div class="progress-list">
          ${simulated.categories.map((item) => progressRow(item)).join("")}
        </div>
        <div class="choice-grid">
          ${simulated.choiceGroups.map((item) => progressRow(item, "primary")).join("")}
        </div>
        ${detailPanel(current, simulated)}
      </section>

      <section class="sim-panel">
        <div class="panel-heading">
          <h2>単位を登録</h2>
          <span>取得済み・履修予定を年度別に管理</span>
        </div>
        <div class="period-picker" aria-label="登録する年度と学期">
          <div class="period-picker-copy">
            <strong>登録する年度・学期</strong>
            <span>下の科目一覧で「取得」または「予定」を選ぶと、この期間で記録されます。</span>
          </div>
          <label class="form-field">
            <span>年度</span>
            <select id="yearSelect" aria-label="年度">
              <option value="1年" ${registrationPeriod.year === "1年" ? "selected" : ""}>1年</option><option value="2年" ${registrationPeriod.year === "2年" ? "selected" : ""}>2年</option><option value="3年" ${registrationPeriod.year === "3年" ? "selected" : ""}>3年</option><option value="4年" ${registrationPeriod.year === "4年" ? "selected" : ""}>4年</option>
            </select>
          </label>
          <label class="form-field">
            <span>学期</span>
            <select id="termSelect" aria-label="学期"><option value="前期" ${registrationPeriod.term === "前期" ? "selected" : ""}>前期</option><option value="後期" ${registrationPeriod.term === "後期" ? "selected" : ""}>後期</option></select>
          </label>
        </div>
        <p class="registration-hint">${registrationPeriod.year}${registrationPeriod.term}に配当されている科目を表示しています。</p>
        <div class="registration-board">${registrationBoard()}</div>
        <div class="simulation-result">
          <div><span>現在の残り</span><strong>${current.remaining}</strong><small>単位</small></div>
          <div class="arrow">→</div>
          <div><span>予定反映後</span><strong>${simulated.remaining}</strong><small>単位</small></div>
        </div>
        <p class="delta">${delta > 0 ? `-${delta} 単位ぶん前進` : "予定単位は未反映です"}</p>
      </section>

      <section class="master-panel">
        <div class="panel-heading">
          <h2>授業マスター検索</h2>
          <span>${catalog.courses.length}件の科目</span>
        </div>
        <div class="toolbar">
          <input id="search" type="search" placeholder="授業コードまたは授業名で検索" />
          <button class="filter active" data-filter="all">すべて</button>
          <button class="filter" data-filter="required">必修</button>
          <button class="filter" data-filter="choiceRequired">選択必修</button>
          <button class="filter" data-filter="elective">選択</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>授業コード</th><th>授業名</th><th>区分</th><th>単位</th><th>配当</th><th>充当先</th></tr>
            </thead>
            <tbody id="courseRows">${catalog.courses.map(courseRow).join("")}</tbody>
          </table>
        </div>
      </section>
    </main>
  `;

  bindEvents();
}

function addCourse(code, status, year, term) {
  const course = catalog.courses.find((item) => item.code === code);
  if (!course) return;
  const existingStatus = registeredStatus(code);
  if (existingStatus === "completed") return;
  if (existingStatus === "planned") {
    if (status === "completed") promoteCourse(code);
    return;
  }
  const record = { ...course, yearTerm: `${year}${term}` };
  if (status === "completed") completed = [...completed, record];
  else planned = [...planned, record];
  if (course.choiceGroupId) detailTarget = course.choiceGroupId;
  else detailTarget = course.categoryId;
  saveLocalState();
  render();
}

function promoteCourse(code) {
  const planIndex = planned.findIndex((course) => course.code === code);
  if (planIndex < 0 || registeredStatus(code) === "completed") return;
  const record = planned[planIndex];
  planned = planned.filter((_, index) => index !== planIndex);
  completed = [...completed, record];
  if (record.choiceGroupId) detailTarget = record.choiceGroupId;
  else detailTarget = record.categoryId;
  saveLocalState();
  render();
}

function cancelCourse(code) {
  completed = completed.filter((course) => course.code !== code);
  planned = planned.filter((course) => course.code !== code);
  saveLocalState();
  render();
}

function bindEvents() {
  document.querySelector("#yearSelect").addEventListener("change", (event) => {
    registrationPeriod.year = event.target.value;
    saveLocalState();
    render();
  });

  document.querySelector("#termSelect").addEventListener("change", (event) => {
    registrationPeriod.term = event.target.value;
    saveLocalState();
    render();
  });

  const masterSearch = document.querySelector("#search");
  let masterFilter = "all";
  masterSearch.addEventListener("input", () => updateMasterRows(masterSearch.value, masterFilter));
  document.querySelectorAll(".filter").forEach((button) => {
    button.addEventListener("click", () => {
      masterFilter = button.dataset.filter;
      document.querySelectorAll(".filter").forEach((item) => item.classList.toggle("active", item === button));
      updateMasterRows(masterSearch.value, masterFilter);
    });
  });

  document.querySelectorAll("[data-remove-planned]").forEach((button) => {
    button.addEventListener("click", () => {
      planned = planned.filter((_, index) => index !== Number(button.dataset.removePlanned));
      saveLocalState();
      render();
    });
  });

  document.querySelectorAll("[data-remove-completed]").forEach((button) => {
    button.addEventListener("click", () => {
      completed = completed.filter((_, index) => index !== Number(button.dataset.removeCompleted));
      saveLocalState();
      render();
    });
  });

  bindCourseActions();

  document.querySelectorAll("[data-detail]").forEach((button) => {
    button.addEventListener("click", () => {
      detailTarget = button.dataset.detail;
      render();
    });
  });
}

function bindCourseActions() {
  document.querySelectorAll("[data-quick-add]").forEach((button) => {
    if (button.dataset.bound) return;
    button.dataset.bound = "true";
    button.addEventListener("click", () => {
      addCourse(button.dataset.quickAdd, button.dataset.status, registrationPeriod.year, registrationPeriod.term);
    });
  });

  document.querySelectorAll("[data-promote]").forEach((button) => {
    if (button.dataset.bound) return;
    button.dataset.bound = "true";
    button.addEventListener("click", () => promoteCourse(button.dataset.promote));
  });

  document.querySelectorAll("[data-cancel]").forEach((button) => {
    if (button.dataset.bound) return;
    button.dataset.bound = "true";
    button.addEventListener("click", () => cancelCourse(button.dataset.cancel));
  });
}

async function loadCatalog() {
  const response = await fetch("./data/requirements-2025.json");
  if (!response.ok) {
    throw new Error("requirements-2025.json を読み込めませんでした");
  }
  catalog = await response.json();
  restoreLocalState();
  render();
}

loadCatalog().catch((error) => {
  document.querySelector("#app").innerHTML = `
    <main class="load-error">
      <h1>データを読み込めませんでした</h1>
      <p>${error.message}</p>
    </main>
  `;
});
