// =========================
// 簡易データモデル
// =========================

// カジ価（合計ポイント）
let kajiScore = 0;

// プロジェクト配列
// stages: plan / do / settle が true なら完了
let projects = [
  {
    id: 1,
    name: "洗濯ルーティン改善",
    stages: {
      plan: false,
      do: false,
      settle: false,
    },
  },
  {
    id: 2,
    name: "平日のキッチンリセット",
    stages: {
      plan: false,
      do: false,
      settle: false,
    },
  },
];

let currentProjectId = null;

// =========================
// DOM要素取得
// =========================

const kajiScoreEl = document.getElementById("kajiScore");

const projectListScreen = document.getElementById("projectListScreen");
const projectDetailScreen = document.getElementById("projectDetailScreen");

const projectListEl = document.getElementById("projectList");
const newProjectNameInput = document.getElementById("newProjectName");
const addProjectBtn = document.getElementById("addProjectBtn");

const backToListBtn = document.getElementById("backToListBtn");
const detailProjectTitleEl = document.getElementById("detailProjectTitle");

const stageButtons = document.querySelectorAll(".stage-complete-btn");
const stageStatusEls = document.querySelectorAll(".stage-status");

// =========================
// 画面切り替え
// =========================

function showScreen(screenName) {
  // いったん全部非表示
  document.querySelectorAll(".screen").forEach((el) => {
    el.classList.remove("active");
  });

  if (screenName === "list") {
    projectListScreen.classList.add("active");
  } else if (screenName === "detail") {
    projectDetailScreen.classList.add("active");
  }
}

// =========================
// カジ価表示更新
// =========================

function updateKajiScoreDisplay() {
  kajiScoreEl.textContent = kajiScore;
}

// =========================
// プロジェクト一覧描画
// =========================

function renderProjectList() {
  projectListEl.innerHTML = "";

  if (projects.length === 0) {
    const li = document.createElement("li");
    li.textContent = "まだプロジェクトがありません。上のフォームから追加してください。";
    li.style.fontSize = "13px";
    li.style.color = "#64748b";
    projectListEl.appendChild(li);
    return;
  }

  projects.forEach((project) => {
    const li = document.createElement("li");
    li.className = "project-item";

    const mainDiv = document.createElement("div");
    mainDiv.className = "project-item-main";

    const nameSpan = document.createElement("span");
    nameSpan.className = "project-name";
    nameSpan.textContent = project.name;

    const statsSpan = document.createElement("span");
    statsSpan.className = "project-stats";
    const completedCount = Object.values(project.stages).filter(Boolean).length;
    statsSpan.textContent = `完了ステップ：${completedCount}/3`;

    mainDiv.appendChild(nameSpan);
    mainDiv.appendChild(statsSpan);

    const openBtn = document.createElement("button");
    openBtn.className = "project-open-btn";
    openBtn.textContent = "開く";
    openBtn.addEventListener("click", () => {
      openProjectDetail(project.id);
    });

    li.appendChild(mainDiv);
    li.appendChild(openBtn);

    // プロジェクト名クリックでも開く
    li.addEventListener("click", (e) => {
      // ボタンクリック時は二重で発火しないように
      if (e.target === openBtn) return;
      openProjectDetail(project.id);
    });

    projectListEl.appendChild(li);
  });
}

// =========================
// プロジェクト詳細
// =========================

function getProjectById(id) {
  return projects.find((p) => p.id === id) || null;
}

function openProjectDetail(projectId) {
  const project = getProjectById(projectId);
  if (!project) return;

  currentProjectId = projectId;
  detailProjectTitleEl.textContent = project.name;

  // ステータス描画
  stageStatusEls.forEach((el) => {
    const stageKey = el.getAttribute("data-stage-status");
    const completed = project.stages[stageKey];

    if (completed) {
      el.textContent = "完了済み（カジ価 +1pt 付与済み）";
      el.classList.remove("pending");
      el.classList.add("completed");
    } else {
      el.textContent = "未完了";
      el.classList.remove("completed");
      el.classList.add("pending");
    }
  });

  // ボタンの活性/非活性
  stageButtons.forEach((btn) => {
    const stageKey = btn.getAttribute("data-stage-key");
    const completed = project.stages[stageKey];
    btn.disabled = completed;
  });

  showScreen("detail");
}

// ステージ完了処理
function completeStage(stageKey) {
  if (!currentProjectId) return;

  const project = getProjectById(currentProjectId);
  if (!project) return;

  const alreadyCompleted = project.stages[stageKey];
  if (alreadyCompleted) {
    return; // 二重処理防止
  }

  // ステージ完了にする
  project.stages[stageKey] = true;

  // カジ価 +1
  kajiScore += 1;
  updateKajiScoreDisplay();

  // 詳細画面を再描画
  openProjectDetail(currentProjectId);
}

// =========================
// 新規プロジェクト追加
// =========================

function addNewProject() {
  const name = newProjectNameInput.value.trim();
  if (!name) {
    alert("プロジェクト名を入力してください。");
    return;
  }

  const newId =
    projects.length === 0 ? 1 : Math.max(...projects.map((p) => p.id)) + 1;

  const newProject = {
    id: newId,
    name,
    stages: {
      plan: false,
      do: false,
      settle: false,
    },
  };

  projects.push(newProject);
  newProjectNameInput.value = "";
  renderProjectList();
}

// =========================
// イベント登録
// =========================

document.addEventListener("DOMContentLoaded", () => {
  // 初期描画
  updateKajiScoreDisplay();
  renderProjectList();

  // ボタンイベント
  addProjectBtn.addEventListener("click", addNewProject);

  newProjectNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      addNewProject();
    }
  });

  backToListBtn.addEventListener("click", () => {
    showScreen("list");
  });

  stageButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const stageKey = btn.getAttribute("data-stage-key");
      completeStage(stageKey);
    });
  });
});
