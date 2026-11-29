"use strict";

// Вход и регистрация. Аккаунты хранятся в этом браузере (localStorage):
// пароль не сохраняется — только его хеш PBKDF2 с солью. У каждого пользователя свои данные.
// Это защита от случайного чужого взгляда на общем компьютере, а не серверная авторизация.

const USERS_KEY = "users_umirzakov";
const SESSION_KEY = "session_umirzakov";
const DATA_KEYS = ["budget_umirzakov", "limit_umirzakov", "regular_umirzakov"];
const HASH_ITERATIONS = 150000;
const LOGIN_PATTERN = /^[a-zA-Zа-яА-ЯёЁ0-9_.-]{3,20}$/;

const authForm = document.getElementById("auth-form");
const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");
const authLogin = document.getElementById("auth-login");
const authPassword = document.getElementById("auth-password");
const authRepeatField = document.getElementById("auth-repeat-field");
const authRepeat = document.getElementById("auth-repeat");
const authRemember = document.getElementById("auth-remember");
const authError = document.getElementById("auth-error");
const authSubmit = document.getElementById("auth-submit");
const authModeButtons = document.querySelectorAll("[data-auth-mode]");
const passwordToggles = document.querySelectorAll("[data-toggle-password]");
let authMode = "login";

// Тема экрана входа совпадает с темой приложения
document.documentElement.classList.toggle("dark", localStorage.getItem("theme_umirzakov") === "dark");

// Читает список аккаунтов; при битых данных — пустой
function loadUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY));
    return users && typeof users === "object" ? users : {};
  } catch {
    return {};
  }
}

// Ключ для поиска аккаунта: логин без пробелов по краям и без учёта регистра
function normalizeLogin(login) {
  return login.trim().toLowerCase();
}

// Переводит байты в шестнадцатеричную строку и обратно
function toHex(bytes) {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex) {
  return new Uint8Array(hex.match(/../g).map((pair) => parseInt(pair, 16)));
}

// Считает хеш пароля PBKDF2-SHA256 с солью
async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: HASH_ITERATIONS },
    key,
    256,
  );
  return toHex(bits);
}

// Сравнивает строки за одинаковое время, чтобы не подсказывать, сколько символов совпало
function safeEqual(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

// Текущий пользователь: из сессии вкладки или из «Запомнить меня»
function getSessionUser() {
  const login = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
  return login && loadUsers()[login] ? login : null;
}

// Запоминает вход: в localStorage, если отмечено «Запомнить меня», иначе до закрытия вкладки
function startSession(login, remember) {
  sessionStorage.setItem(SESSION_KEY, login);
  if (remember) {
    localStorage.setItem(SESSION_KEY, login);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  location.reload();
}

// Выход: сессия забывается, данные пользователя остаются
function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  location.reload();
}

// Данные, внесённые до появления аккаунтов, переходят к первому зарегистрированному пользователю
function adoptLegacyData(login) {
  DATA_KEYS.forEach((key) => {
    const value = localStorage.getItem(key);
    if (value !== null) {
      localStorage.setItem(`${key}:${login}`, value);
      localStorage.removeItem(key);
    }
  });
}

// Переключает форму между «Вход» и «Регистрация»
function setAuthMode(mode) {
  authMode = mode;
  const isRegister = mode === "register";
  authModeButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.authMode === mode)));
  authRepeatField.hidden = !isRegister;
  authRepeat.required = isRegister;
  authPassword.autocomplete = isRegister ? "new-password" : "current-password";
  authTitle.textContent = isRegister ? t("Создать аккаунт") : t("С возвращением!");
  authSubtitle.textContent = isRegister
    ? t("Придумайте логин и пароль — данные будут только вашими.")
    : t("Войдите, чтобы увидеть свой бюджет.");
  authSubmit.textContent = isRegister ? t("Зарегистрироваться") : t("Войти");
  authError.textContent = "";
}

// Проверяет поля и возвращает текст ошибки или пустую строку
function validateAuth(login, password) {
  if (!LOGIN_PATTERN.test(login)) {
    return t("Логин: от 3 до 20 символов — буквы, цифры, точка, дефис или _");
  }
  if (password.length < 6) {
    return t("Пароль должен быть не короче 6 символов");
  }
  if (authMode === "register" && password !== authRepeat.value) {
    return t("Пароли не совпадают");
  }
  return "";
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const login = authLogin.value.trim();
  const password = authPassword.value;
  const error = validateAuth(login, password);
  authError.textContent = error;
  if (error) {
    return;
  }
  if (!window.crypto?.subtle) {
    authError.textContent = t("Браузер не поддерживает шифрование. Откройте приложение в Chrome или Edge.");
    return;
  }

  authSubmit.disabled = true;
  const users = loadUsers();
  const key = normalizeLogin(login);

  try {
    if (authMode === "register") {
      if (users[key]) {
        authError.textContent = t("Такой логин уже занят");
        return;
      }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const isFirstUser = Object.keys(users).length === 0;
      users[key] = { name: login, salt: toHex(salt), hash: await hashPassword(password, salt) };
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      if (isFirstUser) {
        adoptLegacyData(key);
      }
      startSession(key, authRemember.checked);
      return;
    }

    const user = users[key];
    // Хеш считается и для несуществующего логина, чтобы ответ приходил за одинаковое время
    const hash = await hashPassword(password, user ? fromHex(user.salt) : new Uint8Array(16));
    if (!user || !safeEqual(hash, user.hash)) {
      authError.textContent = t("Неверный логин или пароль");
      authPassword.select();
      return;
    }
    startSession(key, authRemember.checked);
  } finally {
    authSubmit.disabled = false;
  }
}

authModeButtons.forEach((button) => button.addEventListener("click", () => setAuthMode(button.dataset.authMode)));
passwordToggles.forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.togglePassword);
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    button.setAttribute("aria-label", isHidden ? t("Скрыть пароль") : t("Показать пароль"));
    button.setAttribute("aria-pressed", String(isHidden));
  });
});
authForm.addEventListener("submit", handleAuthSubmit);
[authLogin, authPassword, authRepeat].forEach((input) =>
  input.addEventListener("input", () => {
    authError.textContent = "";
  }),
);

// Вошёл — показываем приложение и подключаем его код; нет — экран входа
const currentUser = getSessionUser();
if (currentUser) {
  window.currentUser = currentUser;
  document.body.classList.add("signed-in");
  const { name } = loadUsers()[currentUser];
  document.getElementById("profile-name").textContent = name;
  document.getElementById("profile-avatar").textContent = name.slice(0, 1).toUpperCase();
  document.getElementById("logout-button").addEventListener("click", logout);
  const app = document.createElement("script");
  app.src = "script.js";
  document.body.append(app);
} else {
  setAuthMode(Object.keys(loadUsers()).length ? "login" : "register");
  authLogin.focus();
}
