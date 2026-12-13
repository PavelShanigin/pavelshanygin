import { ref, get, push, remove } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";
import { FIREBASE_NODE } from "./firebase-config.js";
import { db, subscribeAuth } from "./auth-core.js";

const RANKS = [
  "Рекрут 1", "Рекрут 2", "Рекрут 3", "Рекрут 4", "Рекрут 5",
  "Страж 1", "Страж 2", "Страж 3", "Страж 4", "Страж 5",
  "Рыцарь 1", "Рыцарь 2", "Рыцарь 3", "Рыцарь 4", "Рыцарь 5",
  "Властелин 1", "Властелин 2", "Властелин 3", "Властелин 4", "Властелин 5",
  "Легенда 1", "Легенда 2", "Легенда 3", "Легенда 4", "Легенда 5",
  "Божество 1", "Божество 2", "Божество 3", "Божество 4", "Божество 5",
  "Титан"
];

const form = document.getElementById("addForm");
const nicknameInput = document.getElementById("nicknameInput");
const teamInput = document.getElementById("teamInput");
const rankInput = document.getElementById("rankInput");
const mmrInput = document.getElementById("mmrInput");
const tableBody = document.getElementById("tableBody");
const reloadBtn = document.getElementById("reloadBtn");
const noticeEl = document.getElementById("notice");
const sortButtons = document.querySelectorAll(".sort-btn");

const playersRef = ref(db, FIREBASE_NODE);

let rows = [];
let sortField = null;
let sortAsc = true;
let isAdmin = false;

function showNotice(text, type = "") {
  noticeEl.textContent = text;
  noticeEl.className = `notice show ${type}`.trim();
}

function hideNotice() {
  noticeEl.className = "notice";
  noticeEl.textContent = "";
}

function escapeHtml(val) {
  return String(val ?? "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[m]));
}

function getRankWeight(rank) {
  const idx = RANKS.indexOf(rank);
  return idx === -1 ? -1 : idx;
}

function getSortedRows() {
  if (!sortField) return [...rows];
  return [...rows].sort((a, b) => {
    let cmp = 0;
    if (sortField === "mmr") {
      cmp = Number(a.mmr) - Number(b.mmr);
    } else if (sortField === "rank") {
      cmp = getRankWeight(a.rank) - getRankWeight(b.rank);
    } else {
      cmp = String(a[sortField] ?? "").localeCompare(String(b[sortField] ?? ""), "ru", { sensitivity: "base" });
    }
    return sortAsc ? cmp : -cmp;
  });
}

function updateSortButtons() {
  const labelMap = { nickname: "Ник", team: "Команда", rank: "Ранг", mmr: "MMR" };
  sortButtons.forEach((btn) => {
    const field = btn.dataset.field;
    if (field === sortField) {
      btn.classList.add("active");
      btn.textContent = `${labelMap[field]} ${sortAsc ? "↑" : "↓"}`;
    } else {
      btn.classList.remove("active");
      btn.textContent = labelMap[field];
    }
  });
}

function renderTable() {
  const list = getSortedRows();
  if (!list.length) {
    tableBody.innerHTML = `<tr><td colspan="5">Записей пока нет</td></tr>`;
    return;
  }

  tableBody.innerHTML = list.map((item) => {
    const deleteBtn = isAdmin
      ? `<button type="button" class="btn btn-danger delete-btn" data-id="${escapeHtml(item.id)}">Удалить</button>`
      : `<span style="color: var(--muted); font-size: 12px;">—</span>`;

    return `
      <tr>
        <td>${escapeHtml(item.nickname)}</td>
        <td>${escapeHtml(item.team)}</td>
        <td>${escapeHtml(item.rank || "Рекрут 1")}</td>
        <td>${escapeHtml(item.mmr)}</td>
        <td>${deleteBtn}</td>
      </tr>
    `;
  }).join("");

  tableBody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleDelete(btn.dataset.id));
  });
}

export async function loadPlayers() {
  hideNotice();
  try {
    const snap = await get(playersRef);
    if (!snap.exists()) {
      rows = [];
      renderTable();
      return;
    }
    const raw = snap.val();
    rows = Object.entries(raw).map(([id, val]) => ({ id, ...val }));
    renderTable();
  } catch (err) {
    showNotice(`Ошибка загрузки из Firebase: ${err.message}`, "error");
    tableBody.innerHTML = `<tr><td colspan="5">Ошибка загрузки</td></tr>`;
  }
}

async function handleDelete(id) {
  if (!window.Auth?.isAdmin()) {
    showNotice("Ошибка: удаление доступно только пользователю с ролью admin.", "error");
    return;
  }
  try {
    await remove(ref(db, `${FIREBASE_NODE}/${id}`));
    await loadPlayers();
  } catch (err) {
    showNotice(`Ошибка удаления: ${err.message}`, "error");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideNotice();

  const payload = {
    nickname: nicknameInput.value.trim(),
    team: teamInput.value.trim(),
    rank: rankInput.value,
    mmr: Number(mmrInput.value)
  };

  if (!payload.nickname || !payload.team || !payload.rank || Number.isNaN(payload.mmr)) {
    showNotice("Заполни все поля корректно.", "error");
    return;
  }

  try {
    await push(playersRef, payload);
    form.reset();
    showNotice("Игрок добавлен в Firebase.", "success");
    await loadPlayers();
  } catch (err) {
    showNotice(`Ошибка добавления: ${err.message}`, "error");
  }
});

reloadBtn.addEventListener("click", loadPlayers);

sortButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const field = btn.dataset.field;
    if (sortField === field) {
      sortAsc = !sortAsc;
    } else {
      sortField = field;
      sortAsc = true;
    }
    updateSortButtons();
    renderTable();
  });
});

subscribeAuth(({ role }) => {
  isAdmin = role === "admin";
  renderTable();
});

updateSortButtons();
loadPlayers();
