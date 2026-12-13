import {
  subscribeAuth,
  loginWithGoogle,
  loginWithGitHub,
  logout
} from "./auth-core.js";

const loginSection = document.getElementById("loginSection");
const profileSection = document.getElementById("profileSection");
const noticeEl = document.getElementById("notice");

const userAvatar = document.getElementById("userAvatar");
const userNameTitle = document.getElementById("userNameTitle");
const roleBadge = document.getElementById("roleBadge");
const firstLoginBadge = document.getElementById("firstLoginBadge");

const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const userRole = document.getElementById("userRole");
const userUid = document.getElementById("userUid");
const userCreated = document.getElementById("userCreated");
const userLastLogin = document.getElementById("userLastLogin");

function showNotice(text, type = "") {
  noticeEl.textContent = text;
  noticeEl.className = `notice show ${type}`.trim();
}

function hideNotice() {
  noticeEl.className = "notice";
  noticeEl.textContent = "";
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("ru-RU");
}

subscribeAuth(({ user, role, isFirstLogin }) => {
  hideNotice();

  if (!user) {
    loginSection.style.display = "block";
    profileSection.style.display = "none";
    return;
  }

  loginSection.style.display = "none";
  profileSection.style.display = "block";

  const displayName = user.displayName || "Без имени";
  const roleLabel = role === "admin" ? "Администратор" : "Зритель";

  userNameTitle.textContent = displayName;
  userName.textContent = displayName;
  userEmail.textContent = user.email || "Скрыта";
  userRole.textContent = roleLabel;
  userUid.textContent = user.uid;
  userCreated.textContent = formatDate(user.metadata?.creationTime);
  userLastLogin.textContent = formatDate(user.metadata?.lastSignInTime);

  roleBadge.textContent = roleLabel;
  roleBadge.className = role === "admin" ? "badge badge-admin" : "badge";

  if (isFirstLogin) {
    firstLoginBadge.textContent = `Первый вход — вам назначена роль ${roleLabel}`;
    firstLoginBadge.style.display = "inline-block";
  } else {
    firstLoginBadge.style.display = "none";
  }

  if (user.photoURL) {
    userAvatar.src = user.photoURL;
    userAvatar.style.display = "block";
  } else {
    userAvatar.style.display = "none";
  }
});

document.getElementById("googleBtn").addEventListener("click", async () => {
  hideNotice();
  try {
    await loginWithGoogle();
  } catch (err) {
    showNotice(`Ошибка входа через Google: ${err.message}`, "error");
  }
});

document.getElementById("githubBtn").addEventListener("click", async () => {
  hideNotice();
  try {
    await loginWithGitHub();
  } catch (err) {
    showNotice(`Ошибка входа через GitHub: ${err.message}`, "error");
  }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  hideNotice();
  try {
    await logout();
  } catch (err) {
    showNotice(`Ошибка выхода: ${err.message}`, "error");
  }
});
