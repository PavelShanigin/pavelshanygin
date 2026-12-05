import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  GithubAuthProvider
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  get,
  set,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

let currentState = {
  ready: false,
  user: null,
  role: null,
  isFirstLogin: false
};

const listeners = new Set();

function notify() {
  listeners.forEach((cb) => cb({ ...currentState }));
  const badge = document.getElementById("navUser");
  if (badge) {
    if (currentState.user) {
      const roleLabel = currentState.role === "admin" ? "Администратор" : "Зритель";
      const name = currentState.user.displayName || currentState.user.email || "Пользователь";
      badge.textContent = `${name} (${roleLabel})`;
    } else {
      badge.textContent = "Гость";
    }
  }
}

async function resolveUserRole(user) {
  const userRoleRef = ref(db, `roles/${user.uid}`);
  const userSnap = await get(userRoleRef);

  if (userSnap.exists()) {
    return {
      role: userSnap.val().role || "viewer",
      isFirstLogin: false
    };
  }

  const allRolesSnap = await get(ref(db, "roles"));
  const assignedRole = !allRolesSnap.exists() ? "admin" : "viewer";

  await set(userRoleRef, {
    role: assignedRole,
    email: user.email || "",
    name: user.displayName || user.email || "Без имени",
    createdAt: serverTimestamp()
  });

  return {
    role: assignedRole,
    isFirstLogin: true
  };
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    currentState = { ready: true, user: null, role: null, isFirstLogin: false };
    notify();
    return;
  }

  try {
    const { role, isFirstLogin } = await resolveUserRole(user);
    currentState = { ready: true, user, role, isFirstLogin };
  } catch (err) {
    console.error("Ошибка загрузки роли:", err);
    currentState = { ready: true, user, role: "viewer", isFirstLogin: false };
  }
  notify();
});

export function subscribeAuth(callback) {
  listeners.add(callback);
  if (currentState.ready) {
    callback({ ...currentState });
  }
  return () => listeners.delete(callback);
}

export async function loginWithGoogle() {
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export async function loginWithGitHub() {
  return signInWithPopup(auth, new GithubAuthProvider());
}

export async function logout() {
  return signOut(auth);
}

window.Auth = {
  isAdmin: () => currentState.role === "admin",
  getRole: () => currentState.role,
  getUser: () => currentState.user
};
