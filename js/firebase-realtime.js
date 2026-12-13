import { ref, onValue, push, remove } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";
import { FIREBASE_NODE } from "./firebase-config.js";
import { db, subscribeAuth } from "./auth-core.js";

const form = document.getElementById("addForm");
const nicknameInput = document.getElementById("nicknameInput");
const teamInput = document.getElementById("teamInput");
const mmrInput = document.getElementById("mmrInput");
const tableBody = document.getElementById("tableBody");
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

function getSortedRows() {
  if (!sortField) return [...rows];
  return [...rows].sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];
    let cmp = 0;
    if (sortField === "mmr") {
      cmp = Number(valA) - Number(valB);
    } else {
      cmp = String(valA ?? "").localeCompare(String(valB ?? ""), "ru", { sensitivity: "base" });
    }
    return sortAsc ? cmp : -cmp;
  });
}

function updateSortButtons() {
  sortButtons.forEach((btn) => {
    const field = btn.dataset.field;
    const labelMap = { nickname: "Ник", team: "Команда", mmr: "MMR" };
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
    tableBody.innerHTML = `<tr><td colspan="4">Записей пока нет</td></tr>`;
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
        <td>${escapeHtml(item.mmr)}</td>
        <td>${deleteBtn}</td>
      </tr>
    `;
  }).join("");

  tableBody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleDelete(btn.dataset.id));
  });
}

async function handleDelete(id) {
  if (!window.Auth?.isAdmin()) {
    showNotice("Ошибка: удаление доступно только пользователю с ролью admin.", "error");
    return;
  }
  try {
    await remove(ref(db, `${FIREBASE_NODE}/${id}`));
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
    mmr: Number(mmrInput.value)
  };

  if (!payload.nickname || !payload.team || Number.isNaN(payload.mmr)) {
    showNotice("Заполни все поля корректно.", "error");
    return;
  }

  try {
    await push(playersRef, payload);
    form.reset();
    showNotice("Запись добавлена (обновится в реальном времени).", "success");
  } catch (err) {
    showNotice(`Ошибка добавления: ${err.message}`, "error");
  }
});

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

onValue(
  playersRef,
  (snap) => {
    if (!snap.exists()) {
      rows = [];
      renderTable();
      return;
    }
    const raw = snap.val();
    rows = Object.entries(raw).map(([id, val]) => ({ id, ...val }));
    renderTable();
  },
  (err) => {
    showNotice(`Ошибка подписки на Firebase Realtime: ${err.message}`, "error");
  }
);
