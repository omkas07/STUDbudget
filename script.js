"use strict";

// Данные хранятся отдельно для каждого пользователя (вошедший пользователь задаётся в auth.js)
const USER_SUFFIX = `:${window.currentUser}`;
const STORAGE_KEY = `budget_umirzakov${USER_SUFFIX}`;
const LIMIT_KEY = `limit_umirzakov${USER_SUFFIX}`;
const THEME_KEY = "theme_umirzakov";
const REGULAR_KEY = `regular_umirzakov${USER_SUFFIX}`;
// Адрес локального сервера ассистента из папки assistant
const ASSISTANT_URL = "http://127.0.0.1:8765";
const MAX_RECORDING_MS = 60000;
const MAX_PHOTO_SIDE = 1600;

const CATEGORIES = {
  income: ["Стипендия", "Подработка", "Помощь семьи", "Другое"],
  expense: ["Еда", "Транспорт", "Связь и интернет", "Учёба", "Развлечения", "Другое"],
};

// Периоды повтора: подпись для интервала 1, сокращение и форма для вопроса «сколько»
const REPEAT_UNITS = {
  day: { once: "Каждый день", short: "дн.", plural: "дней" },
  week: { once: "Каждую неделю", short: "нед.", plural: "недель" },
  month: { once: "Каждый месяц", short: "мес.", plural: "месяцев" },
  year: { once: "Каждый год", short: "г.", plural: "лет" },
};

// Значки категорий для быстрой записи
const CATEGORY_ICONS = {
  Еда: "🍔",
  Транспорт: "🚕",
  "Связь и интернет": "📱",
  Учёба: "📚",
  Развлечения: "🎮",
  Другое: "✨",
  Стипендия: "🎓",
  Подработка: "💼",
  "Помощь семьи": "🏠",
};

// Цвета календаря: оттенок, самая тёмная яркость и граница, ниже которой текст белый
const HEAT = {
  income: { hue: 130, darkest: 22, whiteBelow: 38 },
  expense: { hue: 0, darkest: 30, whiteBelow: 56 },
};

// Группировки статистики: подписи для среднего, счётчика и заголовка
const PERIODS = {
  day: { per: "в день", count: "Дней", title: "По дням" },
  week: { per: "в неделю", count: "Недель", title: "По неделям" },
  month: { per: "в месяц", count: "Месяцев", title: "По месяцам" },
};

// Дни недели по номерам Date.getDay(): воскресенье — 0
const WEEKDAYS = [
  { short: "Вс", name: "воскресенье", ending: "-е", last: "Последнее" },
  { short: "Пн", name: "понедельник", ending: "-й", last: "Последний" },
  { short: "Вт", name: "вторник", ending: "-й", last: "Последний" },
  { short: "Ср", name: "среда", ending: "-я", last: "Последняя" },
  { short: "Чт", name: "четверг", ending: "-й", last: "Последний" },
  { short: "Пт", name: "пятница", ending: "-я", last: "Последняя" },
  { short: "Сб", name: "суббота", ending: "-я", last: "Последняя" },
];

const form = document.getElementById("operation-form");
const formTitle = document.getElementById("form-title");
const typeSelect = document.getElementById("type");
const amountInput = document.getElementById("amount");
const amountError = document.getElementById("amount-error");
const categorySelect = document.getElementById("category");
const customField = document.getElementById("custom-field");
const customInput = document.getElementById("custom-name");
const dateInput = document.getElementById("date");
const dateError = document.getElementById("date-error");
const noteInput = document.getElementById("note");
const regularField = document.getElementById("regular-field");
const repeatSelect = document.getElementById("repeat");
const repeatOptions = document.getElementById("repeat-options");
const everyLabel = document.getElementById("every-label");
const everyInput = document.getElementById("every");
const everyError = document.getElementById("every-error");
const weekdaysField = document.getElementById("weekdays-field");
const monthModeField = document.getElementById("month-mode-field");
const monthModeSelect = document.getElementById("month-mode");
const endSelect = document.getElementById("end");
const untilField = document.getElementById("until-field");
const untilInput = document.getElementById("until");
const timesField = document.getElementById("times-field");
const timesInput = document.getElementById("times");
const endError = document.getElementById("end-error");
const regularSection = document.getElementById("regular-section");
const regularList = document.getElementById("regular-list");
const submitButton = document.getElementById("submit-button");
const cancelButton = document.getElementById("cancel-button");
const monthInput = document.getElementById("month");
const limitInput = document.getElementById("limit");
const limitError = document.getElementById("limit-error");
const totalsSection = document.getElementById("totals");
const balanceOutput = document.getElementById("balance");
const incomeOutput = document.getElementById("income-total");
const expenseOutput = document.getElementById("expense-total");
const limitStatus = document.getElementById("limit-status");
const limitWarning = document.getElementById("limit-warning");
const listEmpty = document.getElementById("list-empty");
const operationList = document.getElementById("operation-list");
const monthReports = [findReport("", "expense"), findReport("", "income")];
const statsReports = [findReport("stats-", "expense"), findReport("stats-", "income")];
const statsTab = document.getElementById("tab-stats");
const statsView = document.getElementById("stats-view");
const statsFrom = document.getElementById("stats-from");
const statsTo = document.getElementById("stats-to");
const statsUnit = document.getElementById("stats-unit");
const statsIncome = document.getElementById("stats-income");
const statsExpense = document.getElementById("stats-expense");
const statsBalance = document.getElementById("stats-balance");
const statsAverageIncomeLabel = document.getElementById("stats-average-income-label");
const statsAverageIncome = document.getElementById("stats-average-income");
const statsAverageExpenseLabel = document.getElementById("stats-average-expense-label");
const statsAverageExpense = document.getElementById("stats-average-expense");
const statsCount = document.getElementById("stats-count");
const statsPeriodsTitle = document.getElementById("stats-periods-title");
const statsEmpty = document.getElementById("stats-empty");
const statsPeriods = document.getElementById("stats-periods");
const themeButton = document.getElementById("theme-button");
const mainTab = document.getElementById("tab-main");
const historyTab = document.getElementById("tab-history");
const mainView = document.getElementById("main-view");
const historyView = document.getElementById("history-view");
const historyFrom = document.getElementById("history-from");
const historyTo = document.getElementById("history-to");
const historyType = document.getElementById("history-type");
const historyOpening = document.getElementById("history-opening");
const historyIncome = document.getElementById("history-income");
const historyExpense = document.getElementById("history-expense");
const historyClosing = document.getElementById("history-closing");
const historyEmpty = document.getElementById("history-empty");
const historyDays = document.getElementById("history-days");
const downloadButton = document.getElementById("download-button");
const statementPeriod = document.getElementById("statement-period");
const statementInfo = document.getElementById("statement-info");
const statementOpening = document.getElementById("statement-opening");
const statementIncome = document.getElementById("statement-income");
const statementExpense = document.getElementById("statement-expense");
const statementClosing = document.getElementById("statement-closing");
const statementRows = document.getElementById("statement-rows");
const pageTitle = document.title;
const importFile = document.getElementById("import-file");
const importStatus = document.getElementById("import-status");
const importPreview = document.getElementById("import-preview");
const importList = document.getElementById("import-list");
const importConfirm = document.getElementById("import-confirm");
const importCancel = document.getElementById("import-cancel");
const importUndo = document.getElementById("import-undo");

const calendarTab = document.getElementById("tab-calendar");
const calendarView = document.getElementById("calendar-view");
const calendarMonth = document.getElementById("calendar-month");
const calendarIncome = document.getElementById("calendar-income");
const calendarExpense = document.getElementById("calendar-expense");
const calendarDays = document.getElementById("calendar-days");
const calendarDetails = document.getElementById("calendar-details");

const assistantView = document.getElementById("assistant-view");
const chatLog = document.getElementById("chat-log");
const chatSuggestions = document.getElementById("chat-suggestions");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatButton = document.getElementById("chat-button");
const voiceButton = document.getElementById("voice-button");
const recordingBar = document.getElementById("recording-bar");
const recordTime = document.getElementById("record-time");
const recordCancel = document.getElementById("record-cancel");
const recordSend = document.getElementById("record-send");
const photoInput = document.getElementById("photo-input");
const photoButton = document.getElementById("photo-button");

const viewTitle = document.getElementById("view-title");
const limitMeter = document.getElementById("limit-meter");
const limitBar = document.getElementById("limit-bar");
const promoButton = document.getElementById("promo-button");
const trendChart = document.getElementById("trend-chart");
const trendDot = document.getElementById("trend-dot");
const trendTip = document.getElementById("trend-tip");
const incomeCount = document.getElementById("income-count");
const expenseCount = document.getElementById("expense-count");

const quickPanel = document.getElementById("quick-panel");
const quickToggle = document.getElementById("quick-toggle");
const assistantToggle = document.getElementById("assistant-toggle");
const quickForm = document.getElementById("quick-form");
const quickAmount = document.getElementById("quick-amount");
const quickSign = document.getElementById("quick-sign");
const quickError = document.getElementById("quick-error");
const quickCategories = document.getElementById("quick-categories");
const quickNote = document.getElementById("quick-note");
const quickDate = document.getElementById("quick-date");
const quickSubmit = document.getElementById("quick-submit");
const quickTypeButtons = quickForm.querySelectorAll(".segmented button");
const toast = document.getElementById("toast");
const toastText = document.getElementById("toast-text");
const toastUndo = document.getElementById("toast-undo");

// Плавающие окна: кнопка в углу и окно, которое она открывает
const popups = {
  quick: { panel: quickPanel, toggle: quickToggle, focus: () => quickAmount },
  assistant: { panel: assistantView, toggle: assistantToggle, focus: () => chatInput },
};
let quickType = "expense";
let quickCategory = CATEGORIES.expense[0];
let toastTimer = 0;
let toastUndoAction = null;

// Вкладки: кнопка и то, что она открывает

const tabs = [
  { button: mainTab, view: mainView },
  { button: historyTab, view: historyView },
  { button: statsTab, view: statsView },
  { button: calendarTab, view: calendarView },
];

let operations = loadList(STORAGE_KEY);
let regulars = loadList(REGULAR_KEY).filter((regular) => regular.next);
let limit = loadLimit();
let editingId = null;
let selectedDate = "";
let chatHistory = [];
let recorder = null;
let foundOperations = [];
let importedIds = [];
let shouldSendRecording = false;

// Читает массив из localStorage; если там пусто или битый JSON, возвращает пустой массив
function loadList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

// Сохраняет операции и регулярные правила в localStorage в виде JSON-строк
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(operations));
  localStorage.setItem(REGULAR_KEY, JSON.stringify(regulars));
}

// Читает лимит из localStorage; 0 означает, что лимит не задан
function loadLimit() {
  return parseAmount(localStorage.getItem(LIMIT_KEY) || "");
}

// Сохраняет лимит или удаляет ключ, если лимит убрали
function saveLimit() {
  if (limit) {
    localStorage.setItem(LIMIT_KEY, String(limit));
  } else {
    localStorage.removeItem(LIMIT_KEY);
  }
}

// Включает тёмную или светлую тему и меняет подпись переключателя
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  const label = isDark ? t("Светлая тема") : t("Тёмная тема");
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
}

// Переключает тему и запоминает выбор в localStorage
function toggleTheme() {
  const theme = document.documentElement.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
  renderCalendar();
}

// Записывает дату по местному времени в формате ГГГГ-ММ-ДД
function formatInputDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Возвращает сегодняшнюю дату по местному времени
function getToday() {
  return formatInputDate(new Date());
}

// Возвращает выбранный в фильтре месяц (ГГГГ-ММ), а если поле очищено — текущий
function getSelectedMonth() {
  return monthInput.value || getToday().slice(0, 7);
}

// Превращает строку ГГГГ-ММ-ДД в дату по местному времени
function parseInputDate(text) {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Возвращает следующий календарный день
function addDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
}

// Порядковый номер дня: нужен, чтобы считать разницу между датами
function getDayNumber(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

// Порядковый номер недели, начинающейся с понедельника
function getWeekNumber(date) {
  return Math.floor((getDayNumber(date) + 3) / 7);
}

// Возвращает число дней в месяце указанной даты
function getMonthLength(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

// Проверяет, выпадает ли повтор на указанный день
function isRepeatDay(rule, date) {
  const start = parseInputDate(rule.start);
  const lastDay = getMonthLength(date);
  const months = (date.getFullYear() - start.getFullYear()) * 12 + date.getMonth() - start.getMonth();
  // В коротком месяце вместо 29–31 числа берётся его последний день
  const isStartDay = date.getDate() === Math.min(start.getDate(), lastDay);

  if (rule.unit === "day") {
    return (getDayNumber(date) - getDayNumber(start)) % rule.every === 0;
  }
  if (rule.unit === "week") {
    const weeks = getWeekNumber(date) - getWeekNumber(start);
    return weeks % rule.every === 0 && rule.weekdays.includes(date.getDay());
  }
  if (rule.unit === "year") {
    return months % (rule.every * 12) === 0 && isStartDay;
  }
  if (months % rule.every !== 0) {
    return false;
  }
  if (rule.monthMode === "day") {
    return isStartDay;
  }
  if (date.getDay() !== start.getDay()) {
    return false;
  }
  return rule.monthMode === "last"
    ? date.getDate() + 7 > lastDay
    : Math.ceil(date.getDate() / 7) === Math.ceil(start.getDate() / 7);
}

// Перебирает дни, начиная с указанного, и возвращает первый день повтора
function findRepeatDate(rule, from) {
  let date = from;
  while (!isRepeatDay(rule, date)) {
    date = addDay(date);
  }
  return formatInputDate(date);
}

// Проверяет, закончился ли повтор по числу раз или по последней дате
function isFinished({ times, done, until, next }) {
  return (times > 0 && done >= times) || (until !== "" && next > until);
}

// Название дня месяца по дню недели, например «4-я среда месяца»
function describeMonthWeekday(date, mode) {
  return describeMonthWeekdayText(date.getDay(), Math.ceil(date.getDate() / 7), mode === "last");
}

// Описывает правило повтора одной строкой
function describeRepeat(rule) {
  const unit = REPEAT_UNITS[rule.unit];
  const start = parseInputDate(rule.start);
  const parts = [rule.every === 1 ? t(unit.once) : t(`Раз в {n} ${unit.short}`, { n: rule.every })];

  if (rule.unit === "week") {
    parts.push(rule.weekdays.map((day) => t(WEEKDAYS[day].short)).join(", "));
  }
  if (rule.unit === "month") {
    parts.push(
      rule.monthMode === "day"
        ? t("{d} числа", { d: start.getDate() })
        : describeMonthWeekday(start, rule.monthMode).replace(/^\S+/, (word) =>
            lang === "en" ? word : word.toLowerCase(),
          ),
    );
  }
  if (rule.until) {
    parts.push(t("до {date}", { date: formatDate(rule.until) }));
  }
  if (rule.times) {
    parts.push(t("осталось раз: {n}", { n: rule.times - rule.done }));
  }
  return parts.join(" · ");
}

// Переводит дату из ГГГГ-ММ-ДД в привычный вид ДД.ММ.ГГГГ
function formatDate(date) {
  return date.split("-").reverse().join(".");
}

// Разделяет разряды и добавляет знак тенге: 42000 → «42 000 ₸»
function formatMoney(amount) {
  return amount.toLocaleString(locale) + " ₸";
}

// Округляет до сотых, чтобы дробные суммы складывались без погрешностей
function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

// Превращает текст из поля в положительное число; если это невозможно, возвращает 0
function parseAmount(text) {
  const amount = roundMoney(Number(text.trim().replace(",", ".")));
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

// Заполняет список категорий в соответствии с выбранным типом операции
function updateCategoryOptions() {
  const options = CATEGORIES[typeSelect.value].map((name) => new Option(t(name), name));
  categorySelect.replaceChildren(...options);
  updateCustomField();
}

// Показывает поле своего названия, только если выбрана категория «Другое»
function updateCustomField() {
  customField.hidden = categorySelect.value !== "Другое";
}

// Название для списков: у «Другое» добавляется своё название, если оно задано
function getCategoryTitle({ category, customName }) {
  return customName ? `${t(category)}: ${customName}` : t(category);
}

// Заполняет варианты дня месяца по выбранной дате: число, N-й или последний день недели
function updateMonthModes() {
  const date = parseInputDate(dateInput.value || getToday());
  const selected = monthModeSelect.value;
  const options = [new Option(t("{d} числа", { d: date.getDate() }), "day")];

  if (date.getDate() <= 28) {
    options.push(new Option(describeMonthWeekday(date, "weekday"), "weekday"));
  }
  if (date.getDate() + 7 > getMonthLength(date)) {
    options.push(new Option(describeMonthWeekday(date, "last"), "last"));
  }
  monthModeSelect.replaceChildren(...options);

  if (options.some((option) => option.value === selected)) {
    monthModeSelect.value = selected;
  }
}

// Показывает поле последней даты или количества раз
function updateEndFields() {
  untilField.hidden = endSelect.value !== "date";
  timesField.hidden = endSelect.value !== "times";
  endError.textContent = "";
}

// Показывает настройки, нужные для выбранного вида повтора
function updateRepeatFields() {
  const unit = REPEAT_UNITS[repeatSelect.value];
  repeatOptions.hidden = !unit;
  weekdaysField.hidden = repeatSelect.value !== "week";
  monthModeField.hidden = repeatSelect.value !== "month";
  everyLabel.textContent = unit ? t(`Раз в сколько ${unit.plural}`) : "";
  everyError.textContent = "";
  updateMonthModes();
  updateEndFields();
}

// Возвращает форму в режим добавления с сегодняшней датой
function resetForm() {
  editingId = null;
  form.reset();
  dateInput.value = getToday();
  amountError.textContent = "";
  dateError.textContent = "";
  formTitle.textContent = t("Новая операция");
  submitButton.textContent = t("Добавить");
  cancelButton.hidden = true;
  regularField.hidden = false;
  updateRepeatFields();
  updateCategoryOptions();
}

// Читает и проверяет поля формы; при ошибке выводит её под полем и возвращает null
function readForm() {
  const amount = parseAmount(amountInput.value);
  const isAmountValid = amount > 0;
  const date = dateInput.value;

  amountError.textContent = isAmountValid ? "" : t("Введите положительное число, например 1500");
  dateError.textContent = date ? "" : t("Укажите дату");

  if (!isAmountValid || !date) {
    return null;
  }

  return {
    type: typeSelect.value,
    amount,
    category: categorySelect.value,
    customName: categorySelect.value === "Другое" ? customInput.value.trim() : "",
    date,
    note: noteInput.value.trim(),
  };
}

// Проверяет, что введено целое число от 1 до 365
function isRepeatNumber(number) {
  return Number.isInteger(number) && number >= 1 && number <= 365;
}

// Читает настройки повтора; при ошибке выводит её и возвращает null
function readRepeat(start) {
  const every = Number(everyInput.value);
  const today = getToday();
  const yearAgo = `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`;
  const isTooOld = start < yearAgo;

  everyError.textContent = isRepeatNumber(every) ? "" : t("Введите целое число от 1 до 365");
  dateError.textContent = isTooOld ? t("Повтор можно начать не раньше, чем год назад") : "";
  endError.textContent = "";

  if (!isRepeatNumber(every) || isTooOld) {
    return null;
  }

  const checked = [...weekdaysField.querySelectorAll("input:checked")];
  const rule = {
    unit: repeatSelect.value,
    every,
    start,
    weekdays: checked.length
      ? checked.map((input) => Number(input.value))
      : [parseInputDate(start).getDay()],
    monthMode: monthModeSelect.value,
    until: endSelect.value === "date" ? untilInput.value : "",
    times: endSelect.value === "times" ? Number(timesInput.value) : 0,
  };

  if (endSelect.value === "times" && !isRepeatNumber(rule.times)) {
    endError.textContent = t("Введите количество от 1 до 365");
    return null;
  }
  if (endSelect.value === "date" && !(findRepeatDate(rule, parseInputDate(start)) <= rule.until)) {
    endError.textContent = t("Укажите дату не раньше первого повтора");
    return null;
  }
  return rule;
}

// Возвращает новый id, который не совпадает с id уже записанных операций
function createId() {
  return operations.reduce((id, operation) => Math.max(id, operation.id + 1), Date.now());
}

// Добавляет новую операцию в массив и возвращает её id
function addOperation(data) {
  const id = createId();
  operations.push({ id, ...data });
  updateData();
  return id;
}

// Создаёт операции по регулярным правилам, дата которых уже наступила
function applyRegulars() {
  const today = getToday();
  let isAdded = false;

  regulars.forEach((regular) => {
    const { type, amount, category, customName, note } = regular;

    while (!isFinished(regular) && regular.next <= today) {
      const date = regular.next;
      operations.push({ id: createId(), type, amount, category, customName, date, note });
      regular.done += 1;
      regular.next = findRepeatDate(regular, addDay(parseInputDate(regular.next)));
      isAdded = true;
    }
  });

  regulars = regulars.filter((regular) => !isFinished(regular));
  return isAdded;
}

// Запоминает регулярное правило и сразу создаёт по нему наступившие операции
function addRegular({ type, amount, category, customName, note }, rule) {
  const next = findRepeatDate(rule, parseInputDate(rule.start));
  regulars.push({ id: createId(), type, amount, category, customName, note, ...rule, next, done: 0 });
  applyRegulars();
  updateData();
}

// Отменяет повтор; уже созданные операции остаются в списке
function deleteRegular(id) {
  regulars = regulars.filter((regular) => regular.id !== id);
  updateData();
}

// Загружает операцию в форму и включает режим редактирования
function startEdit(id) {
  const operation = operations.find((item) => item.id === id);
  resetForm();
  editingId = id;
  typeSelect.value = operation.type;
  updateCategoryOptions();
  categorySelect.value = operation.category;
  updateCustomField();
  customInput.value = operation.customName || "";
  amountInput.value = operation.amount;
  dateInput.value = operation.date;
  noteInput.value = operation.note;
  formTitle.textContent = t("Редактирование операции");
  submitButton.textContent = t("Сохранить");
  cancelButton.hidden = false;
  regularField.hidden = true;
  amountInput.focus();
}

// Заменяет редактируемую операцию новыми данными, сохраняя её id
function saveOperation(data) {
  operations = operations.map((operation) =>
    operation.id === editingId ? { id: editingId, ...data } : operation,
  );
  updateData();
}

// Удаляет операцию по её id
function deleteOperation(id) {
  if (id === editingId) {
    resetForm();
  }
  operations = operations.filter((operation) => operation.id !== id);
  updateData();
}

// Сохраняет данные и перерисовывает страницу после любого изменения
function updateData() {
  saveData();
  render();
}

// Оставляет только операции выбранного месяца
function filterByMonth(list, month) {
  return list.filter((operation) => operation.date.slice(0, 7) === month);
}

// Считает сумму доходов, сумму расходов и баланс
function calcTotals(list) {
  let income = 0;
  let expense = 0;

  list.forEach((operation) => {
    if (operation.type === "income") {
      income += operation.amount;
    } else {
      expense += operation.amount;
    }
  });

  return {
    income: roundMoney(income),
    expense: roundMoney(expense),
    balance: roundMoney(income - expense),
  };
}

// Складывает расходы или доходы по категориям и сортирует по убыванию суммы
function groupByCategory(list, type) {
  const sums = {};

  list
    .filter((operation) => operation.type === type)
    .forEach((operation) => {
      sums[operation.category] = roundMoney((sums[operation.category] || 0) + operation.amount);
    });

  return Object.entries(sums)
    .map(([name, sum]) => ({ name, sum }))
    .sort((a, b) => b.sum - a.sum);
}

// Возвращает цвет категории: переменная --chart-N по её номеру в списке категорий
function getCategoryColor(type, name) {
  return `var(--chart-${CATEGORIES[type].indexOf(name) + 1}, var(--muted))`;
}

// Создаёт элемент с классом и безопасно записанным текстом
function createNode(tag, className, text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

// Квадратная иконка операции: первая буква категории на тёмном фоне
function createIcon(operation) {
  const icon = createNode("span", `operation-icon icon-${operation.type}`, t(operation.category).slice(0, 1));
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

// Создаёт кнопку с обработчиком нажатия
function createButton(text, onClick) {
  const button = createNode("button", "button button-secondary", text);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

// Знак перед суммой: «+» у дохода, «−» у расхода
function getSign(type) {
  return type === "income" ? "+" : "−";
}

// Создаёт блок суммы: доход зелёный со знаком «+», расход красный со знаком «−»
function createAmount({ type, amount }) {
  return createNode("div", `operation-amount ${type}`, getSign(type) + formatMoney(amount));
}

// Создаёт строку списка для одной операции
function createOperationItem(operation) {
  const info = createNode("div", "operation-info");
  info.append(
    createNode("div", "operation-category", getCategoryTitle(operation)),
    createNode("div", "operation-date", formatDate(operation.date)),
    createNode("div", "operation-note", operation.note),
  );

  const actions = createNode("div", "actions");
  actions.append(
    createButton(t("Изменить"), () => startEdit(operation.id)),
    createButton(t("Удалить"), () => deleteOperation(operation.id)),
  );

  const item = createNode("li", "operation");
  item.append(createIcon(operation), info, createAmount(operation), actions);
  return item;
}

// Создаёт строку списка для одного регулярного правила
function createRegularItem(regular) {
  const info = createNode("div", "operation-info");
  info.append(
    createNode("div", "operation-category", getCategoryTitle(regular)),
    createNode("div", "operation-date", describeRepeat(regular)),
    createNode("div", "operation-date", t("Следующая: {date}", { date: formatDate(regular.next) })),
    createNode("div", "operation-note", regular.note),
  );

  const actions = createNode("div", "actions");
  actions.append(createButton(t("Отменить повтор"), () => deleteRegular(regular.id)));

  const item = createNode("li", "operation");
  item.append(createIcon(regular), info, createAmount(regular), actions);
  return item;
}

// Выводит регулярные правила; если их нет, блок скрыт
function renderRegulars() {
  regularSection.hidden = regulars.length === 0;
  regularList.replaceChildren(...regulars.map(createRegularItem));
}

// Порядок сортировки: сначала новые даты, внутри даты — новые записи
function compareNewestFirst(a, b) {
  return b.date.localeCompare(a.date) || b.id - a.id;
}

// Выводит список операций (новые даты сверху) или подсказку, если он пуст
function renderList(list) {
  const sorted = [...list].sort(compareNewestFirst);
  operationList.replaceChildren(...sorted.map(createOperationItem));

  listEmpty.hidden = list.length > 0;
  listEmpty.textContent = operations.length
    ? t("За выбранный месяц операций нет.")
    : t("Операций пока нет. Добавьте первую с помощью формы.");
}

// Выводит баланс, доходы и расходы
function renderTotals(totals) {
  balanceOutput.textContent = formatMoney(totals.balance);
  balanceOutput.classList.toggle("expense", totals.balance < 0);
  incomeOutput.textContent = formatMoney(totals.income);
  expenseOutput.textContent = formatMoney(totals.expense);
}

// Выводит остаток лимита и предупреждает о превышении
function renderLimit(expense) {
  const remaining = roundMoney(limit - expense);
  const isOver = limit > 0 && remaining < 0;

  limitStatus.textContent = limit
    ? t("Остаток лимита: {sum}", { sum: formatMoney(remaining) })
    : t("Лимит расходов не задан");
  limitWarning.hidden = !isOver;
  limitWarning.textContent = isOver ? t("Внимание: лимит превышен на {sum}!", { sum: formatMoney(-remaining) }) : "";
  totalsSection.classList.toggle("over-limit", isOver);
  limitMeter.hidden = !limit;
  limitBar.style.width = `${Math.min(limit ? (expense / limit) * 100 : 0, 100)}%`;
}

// «5 операций» на выбранном языке
function countOperations(count) {
  return countOperationsText(count);
}

// Рисует линию баланса по дням месяца (до сегодня, если месяц текущий)
function renderTrend(list, month) {
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const today = getToday();
  const lastDay = today.startsWith(month) ? Number(today.slice(8)) : daysInMonth;

  const points = [];
  let balance = 0;
  for (let day = 1; day <= lastDay; day += 1) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    list.filter((operation) => operation.date === date).forEach(({ type, amount }) => {
      balance = roundMoney(balance + (type === "income" ? amount : -amount));
    });
    points.push(balance);
  }

  const min = Math.min(0, ...points);
  const max = Math.max(0, ...points);
  const range = max - min || 1;
  const toX = (index) => (daysInMonth > 1 ? (index / (daysInMonth - 1)) * 300 : 150);
  const toY = (value) => 8 + (1 - (value - min) / range) * 64;
  const line = points.map((value, index) => `${toX(index).toFixed(1)},${toY(value).toFixed(1)}`);
  const lastX = toX(points.length - 1);

  trendChart.innerHTML = `
    <line class="trend-zero" x1="0" x2="300" y1="${toY(0)}" y2="${toY(0)}" vector-effect="non-scaling-stroke"/>
    <polygon class="trend-area" points="0,80 ${line.join(" ")} ${lastX},80"/>
    <polyline class="trend-line" points="${line.join(" ")}" vector-effect="non-scaling-stroke"/>
    <line class="trend-cursor" x1="${lastX}" x2="${lastX}" y1="${toY(points.at(-1))}" y2="80" vector-effect="non-scaling-stroke"/>`;

  const hasData = list.length > 0;
  trendDot.hidden = !hasData;
  trendTip.hidden = !hasData;
  const left = `${(lastX / 300) * 100}%`;
  const top = `${(toY(points.at(-1)) / 80) * 100}%`;
  trendDot.style.left = left;
  trendDot.style.top = top;
  trendTip.style.left = left;
  trendTip.style.top = top;
  trendTip.classList.toggle("tip-left", lastX > 220);
  trendTip.textContent = formatMoney(points.at(-1));
}

// Находит элементы блока с диаграммой: prefix отличает главную вкладку от статистики
function findReport(prefix, type) {
  const name = prefix + type;
  return {
    type,
    empty: document.getElementById(`${name}-report-empty`),
    content: document.getElementById(`${name}-report-content`),
    rows: document.getElementById(`${name}-rows`),
    chart: document.getElementById(`${name}-chart`),
    legend: document.getElementById(`${name}-legend`),
  };
}

// Выводит таблицу категорий: сумма и доля от общей суммы
function renderCategories(view, categories, total) {
  const rows = categories.map(({ name, sum }) => {
    const row = document.createElement("tr");
    row.append(
      createNode("td", "", t(name)),
      createNode("td", "", formatMoney(sum)),
      createNode("td", "", `${Math.round((sum / total) * 100)} %`),
    );
    return row;
  });
  view.rows.replaceChildren(...rows);
}

// Рисует круговую диаграмму через conic-gradient и легенду к ней
function renderChart(view, categories, total) {
  let start = 0;
  const sectors = categories.map(({ name, sum }) => {
    const end = start + (sum / total) * 100;
    const sector = `${getCategoryColor(view.type, name)} ${start}% ${end}%`;
    start = end;
    return sector;
  });
  view.chart.style.background = `conic-gradient(${sectors.join(", ")})`;

  const items = categories.map(({ name }) => {
    const marker = createNode("span", "legend-color");
    marker.style.background = getCategoryColor(view.type, name);

    const item = document.createElement("li");
    item.append(marker, createNode("span", "", t(name)));
    return item;
  });
  view.legend.replaceChildren(...items);
}

// Показывает категории с диаграммой или сообщение, что расходов (доходов) нет
function renderReport(view, list) {
  const categories = groupByCategory(list, view.type);
  const total = calcTotals(list)[view.type];
  const hasData = categories.length > 0;
  view.empty.hidden = hasData;
  view.content.hidden = !hasData;
  renderCategories(view, categories, total);
  renderChart(view, categories, total);
}

// Отбирает операции за период; пустая граница означает «без ограничения»
function filterByPeriod(list, from, to) {
  return list.filter(({ date }) => (!from || date >= from) && (!to || date <= to));
}

// Создаёт блок выписки за один день с остатком на конец этого дня
function createHistoryDay(date, dayOperations) {
  const title = parseInputDate(date).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const { balance } = calcTotals(filterByPeriod(operations, "", date));

  const list = createNode("ul", "operation-list");
  dayOperations.forEach((operation) => {
    const info = createNode("div", "operation-info");
    info.append(
      createNode("div", "operation-category", getCategoryTitle(operation)),
      createNode("div", "operation-note", operation.note),
    );
    const item = createNode("li", "operation");
    item.append(createIcon(operation), info, createAmount(operation));
    list.append(item);
  });

  const day = createNode("section", "history-day");
  day.append(
    createNode("h3", "", title),
    createNode("p", "history-balance", t("Остаток на конец дня: {sum}", { sum: formatMoney(balance) })),
    list,
  );
  return day;
}

// Собирает данные выписки по выбранному периоду и фильтру
function getStatement() {
  const from = historyFrom.value;
  const to = historyTo.value;
  const isWrongPeriod = from !== "" && to !== "" && from > to;
  const period = isWrongPeriod ? [] : filterByPeriod(operations, from, to);
  const earlier = from && !isWrongPeriod ? operations.filter(({ date }) => date < from) : [];
  const opening = calcTotals(earlier).balance;
  const totals = calcTotals(period);
  const shown = period
    .filter(({ type }) => !historyType.value || type === historyType.value)
    .sort(compareNewestFirst);

  return {
    from,
    to,
    isWrongPeriod,
    shown,
    opening,
    income: totals.income,
    expense: totals.expense,
    closing: roundMoney(opening + totals.balance),
  };
}

// Выводит выписку за выбранный период: остатки, обороты и операции по дням
function renderHistory() {
  const { isWrongPeriod, shown, opening, income, expense, closing } = getStatement();

  historyOpening.textContent = formatMoney(opening);
  historyIncome.textContent = formatMoney(income);
  historyExpense.textContent = formatMoney(expense);
  historyClosing.textContent = formatMoney(closing);
  downloadButton.disabled = shown.length === 0;

  const dates = [...new Set(shown.map(({ date }) => date))];
  historyDays.replaceChildren(
    ...dates.map((date) => createHistoryDay(date, shown.filter((item) => item.date === date))),
  );

  historyEmpty.hidden = shown.length > 0;
  historyEmpty.textContent = isWrongPeriod
    ? t("Начальная дата позже конечной.")
    : t("За выбранный период операций нет.");
}

// Создаёт строку таблицы печатной выписки
function createStatementRow(operation) {
  const amount = document.createElement("td");
  amount.append(createAmount(operation));

  const row = document.createElement("tr");
  row.append(
    createNode("td", "", formatDate(operation.date)),
    createNode("td", "", getCategoryTitle(operation)),
    createNode("td", "", operation.note),
    amount,
  );
  return row;
}

// Заполняет печатную выписку и открывает окно печати, где выбирают «Сохранить как PDF»
function downloadStatement() {
  const { from, to, shown, opening, income, expense, closing } = getStatement();
  const start = from ? t("с {date}", { date: formatDate(from) }) : t("с начала учёта");
  const end = to ? t("по {date}", { date: formatDate(to) }) : t("по последнюю операцию");

  statementPeriod.textContent = t("Период: {start} {end}", { start, end });
  statementInfo.textContent = t("Сформирована {date}. Показаны: {what}.", {
    date: formatDate(getToday()),
    what: historyType.selectedOptions[0].textContent.toLowerCase(),
  });
  statementOpening.textContent = formatMoney(opening);
  statementIncome.textContent = formatMoney(income);
  statementExpense.textContent = formatMoney(expense);
  statementClosing.textContent = formatMoney(closing);
  statementRows.replaceChildren(...shown.map(createStatementRow));

  // Заголовок страницы браузер предлагает как имя PDF-файла
  document.title = t("Выписка {date}", { date: formatDate(getToday()) });
  document.body.classList.add("print-statement");
  window.print();
}

// Возвращает обычный вид страницы после закрытия окна печати
function finishPrint() {
  document.title = pageTitle;
  document.body.classList.remove("print-statement");
}

// Возвращает ключ периода для даты: сам день, понедельник её недели или месяц
function getPeriodKey(date, unit) {
  if (unit === "month") {
    return date.slice(0, 7);
  }
  if (unit === "week") {
    const day = parseInputDate(date);
    const daysFromMonday = (day.getDay() + 6) % 7;
    return formatInputDate(
      new Date(day.getFullYear(), day.getMonth(), day.getDate() - daysFromMonday),
    );
  }
  return date;
}

// Делает из ключа периода подпись: дату, диапазон недели или название месяца
function getPeriodTitle(key, unit) {
  if (unit === "month") {
    return parseInputDate(`${key}-01`).toLocaleDateString(locale, {
      month: "long",
      year: "numeric",
    });
  }
  if (unit === "week") {
    const monday = parseInputDate(key);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    return `${formatDate(key)} – ${formatDate(formatInputDate(sunday))}`;
  }
  return formatDate(key);
}

// Считает, сколько дней, недель или месяцев от первой даты до последней включительно
function countPeriods(start, end, unit) {
  const first = parseInputDate(start);
  const last = parseInputDate(end);

  if (unit === "month") {
    return (last.getFullYear() - first.getFullYear()) * 12 + last.getMonth() - first.getMonth() + 1;
  }
  const getNumber = unit === "week" ? getWeekNumber : getDayNumber;
  return getNumber(last) - getNumber(first) + 1;
}

// Считает доходы и расходы по каждому периоду, новые периоды сверху
function groupByPeriod(list, unit) {
  const keys = [...new Set(list.map(({ date }) => getPeriodKey(date, unit)))].sort().reverse();
  return keys.map((key) => ({
    key,
    ...calcTotals(list.filter(({ date }) => getPeriodKey(date, unit) === key)),
  }));
}

// Создаёт полосу столбчатой диаграммы с подписью и суммой
function createBar(label, type, amount, max) {
  const fill = createNode("span", `bar-fill bar-${type}`);
  fill.style.width = `${(amount / max) * 100}%`;
  const track = createNode("span", "bar-track");
  track.append(fill);

  const row = createNode("div", "bar-row");
  row.append(createNode("span", "bar-label", label), track, createNode("span", type, formatMoney(amount)));
  return row;
}

// Выводит доходы и расходы по периодам полосами в общем масштабе
function renderPeriods(periods, unit) {
  const max = Math.max(...periods.flatMap(({ income, expense }) => [income, expense]));
  const blocks = periods.map(({ key, income, expense }) => {
    const block = createNode("div", "period");
    block.append(
      createNode("h3", "", getPeriodTitle(key, unit)),
      createBar(t("Доход"), "income", income, max),
      createBar(t("Расход"), "expense", expense, max),
    );
    return block;
  });
  statsPeriods.replaceChildren(...blocks);
}

// Выводит статистику за выбранный период: итоги, средние, диаграммы и разбивку
function renderStats() {
  const from = statsFrom.value;
  const to = statsTo.value;
  const unit = statsUnit.value;
  const isWrongPeriod = from !== "" && to !== "" && from > to;
  const period = isWrongPeriod ? [] : filterByPeriod(operations, from, to);
  const totals = calcTotals(period);
  const names = PERIODS[unit];

  // Пустые дни, недели и месяцы внутри периода тоже участвуют в среднем
  let count = 0;
  if (period.length) {
    const dates = period.map(({ date }) => date).sort();
    const lastDate = dates[dates.length - 1];
    const today = getToday();
    const end = to || (lastDate > today ? lastDate : today);
    count = countPeriods(from || dates[0], end, unit);
  }

  statsIncome.textContent = formatMoney(totals.income);
  statsExpense.textContent = formatMoney(totals.expense);
  statsBalance.textContent = formatMoney(totals.balance);
  statsBalance.classList.toggle("expense", totals.balance < 0);
  statsAverageIncomeLabel.textContent = t("Средний доход {per}", { per: t(names.per) });
  statsAverageIncome.textContent = formatMoney(count ? roundMoney(totals.income / count) : 0);
  statsAverageExpenseLabel.textContent = t("Средний расход {per}", { per: t(names.per) });
  statsAverageExpense.textContent = formatMoney(count ? roundMoney(totals.expense / count) : 0);
  statsCount.textContent = t(`${names.count} в расчёте среднего: {n}`, { n: count });

  statsReports.forEach((view) => renderReport(view, period));

  statsPeriodsTitle.textContent = t(names.title);
  statsEmpty.hidden = period.length > 0;
  statsEmpty.textContent = isWrongPeriod
    ? t("Начальная дата позже конечной.")
    : t("За выбранный период операций нет.");
  renderPeriods(groupByPeriod(period, unit), unit);
}

// Сокращает сумму для узкого экрана: 1800 → «1,8к», 2000000 → «2м»
function formatShort(amount) {
  const format = (value) => value.toLocaleString(locale, { maximumFractionDigits: 1 });

  if (amount >= 1000000) {
    return t("{n}м", { n: format(amount / 1000000) });
  }
  if (amount >= 1000) {
    return t("{n}к", { n: format(amount / 1000) });
  }
  return format(amount);
}

// Половина клетки календаря: чем больше сумма относительно максимума месяца, тем темнее цвет
function createDayHalf(type, amount, max) {
  const half = createNode("span", `day-half day-${type}`);
  if (!amount) {
    return half;
  }

  const { hue, darkest, whiteBelow } = HEAT[type];
  if (document.documentElement.classList.contains("dark")) {
    // В тёмной теме — полупрозрачный цвет: чем больше сумма, тем ярче
    const alpha = 0.2 + 0.5 * (amount / max);
    half.style.background = `hsl(${hue} 70% 52% / ${alpha.toFixed(2)})`;
    half.style.color = "#ffffff";
  } else {
    const lightness = 92 - (92 - darkest) * (amount / max);
    half.style.background = `hsl(${hue} 65% ${lightness}%)`;
    half.style.color = lightness < whiteBelow ? "#ffffff" : "#000000";
  }
  half.append(
    createNode("span", "amount-full", getSign(type) + formatMoney(amount)),
    createNode("span", "amount-short", getSign(type) + formatShort(amount)),
  );
  return half;
}

// Создаёт клетку дня: число, доходы и расходы; нажатие показывает операции
function createCalendarDay({ date, income, expense }, maxima) {
  const day = createNode("button", "day");
  day.type = "button";
  day.classList.toggle("today", date === getToday());
  day.setAttribute("aria-pressed", String(date === selectedDate));
  day.append(
    createNode("span", "day-number", String(Number(date.slice(8)))),
    createDayHalf("income", income, maxima.income),
    createDayHalf("expense", expense, maxima.expense),
  );
  day.addEventListener("click", () => {
    selectedDate = date;
    renderCalendar();
  });
  return day;
}

// Выводит операции выбранного в календаре дня или подсказку
function renderDayDetails(month) {
  const isSelected = selectedDate.startsWith(month);
  const list = operations
    .filter(({ date }) => isSelected && date === selectedDate)
    .sort(compareNewestFirst);

  if (list.length) {
    calendarDetails.replaceChildren(createHistoryDay(selectedDate, list));
    return;
  }
  const hint = isSelected
    ? t("{date}: операций нет.", { date: formatDate(selectedDate) })
    : t("День не выбран.");
  calendarDetails.replaceChildren(createNode("p", "empty-message", hint));
}

// Рисует календарь выбранного месяца с окраской дней по суммам
function renderCalendar() {
  const month = calendarMonth.value || getToday().slice(0, 7);
  const first = parseInputDate(`${month}-01`);
  const days = Array.from({ length: getMonthLength(first) }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, "0")}`;
    return { date, ...calcTotals(operations.filter((operation) => operation.date === date)) };
  });
  const maxima = {
    income: Math.max(...days.map(({ income }) => income)),
    expense: Math.max(...days.map(({ expense }) => expense)),
  };
  // Пустые клетки перед первым числом: неделя начинается с понедельника
  const blanks = Array.from({ length: (first.getDay() + 6) % 7 }, () => createNode("span", ""));
  const totals = calcTotals(filterByMonth(operations, month));

  calendarDays.replaceChildren(...blanks, ...days.map((day) => createCalendarDay(day, maxima)));
  calendarIncome.textContent = formatMoney(totals.income);
  calendarExpense.textContent = formatMoney(totals.expense);
  renderDayDetails(month);
}

// Прокручивает чат к последнему сообщению
function scrollChat() {
  chatLog.scrollTop = chatLog.scrollHeight;
}

// Добавляет пузырь сообщения со временем; текст выводится без разбора HTML
function addChatMessage(role, text) {
  const time = new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const message = createNode("div", `chat-message chat-${role}`);
  message.append(createNode("div", "chat-text", text), createNode("div", "chat-time", time));
  chatLog.append(message);
  scrollChat();
  return message;
}

// Меняет текст уже показанного сообщения
function setMessageText(message, text) {
  message.querySelector(".chat-text").textContent = text;
  scrollChat();
}

// Проигрывает голосовой ответ без плеера в чате: в сообщениях остаётся только текст
function playAudio(blob) {
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.addEventListener("ended", () => URL.revokeObjectURL(url));
  return audio.play();
}

// Отправляет запрос серверу ассистента; при ошибке бросает исключение с её текстом
async function requestAssistant(path, contentType, body) {
  const response = await fetch(ASSISTANT_URL + path, {
    method: "POST",
    headers: { "Content-Type": contentType },
    body,
  });
  if (!response.ok) {
    const { error } = await response.json();
    throw new Error(error);
  }
  return response;
}

// Объясняет ошибку запроса: TypeError означает, что до сервера не удалось достучаться
function describeError(error) {
  return error instanceof TypeError
    ? t("Сервер ассистента не запущен. Как запустить, написано в README.md.")
    : t("Ошибка: {message}", { message: error.message });
}

// Блокирует отправку, микрофон и фото, пока ассистент занят
function setChatBusy(isBusy) {
  chatButton.disabled = isBusy;
  voiceButton.disabled = isBusy;
  photoButton.disabled = isBusy;
}

// Операция одной строкой: сумма, категория, дата
function describeOperation(operation) {
  return [
    getSign(operation.type) + formatMoney(operation.amount),
    getCategoryTitle(operation),
    formatDate(operation.date),
  ].join(" · ");
}

// Сообщает о записанной ассистентом операции и даёт её отменить
function showAddedOperation(operation, id) {
  const summary = describeOperation(operation);
  const message = addChatMessage("assistant", t("Записано: {summary}", { summary }));
  const undoButton = createButton(t("Отменить"), () => {
    deleteOperation(id);
    setMessageText(message, t("Отменено: {summary}", { summary }));
    undoButton.remove();
  });
  message.append(undoButton);
  scrollChat();
}

// Проверяет операцию от сервера так же, как ввод из формы; неправильную заменяет на null
function parseServerOperation({ type, amount, category, customName, date, note }) {
  const operation = {
    type,
    amount: parseAmount(String(amount)),
    category,
    customName: String(customName || ""),
    date: String(date),
    note: String(note || ""),
  };
  const isValid =
    operation.amount > 0 &&
    Boolean(CATEGORIES[type]?.includes(category)) &&
    /^\d{4}-\d{2}-\d{2}$/.test(operation.date);

  return isValid ? operation : null;
}

// Добавляет в бюджет операции, которые записал ассистент
function applyAssistantOperations(list) {
  list
    .map(parseServerOperation)
    .filter(Boolean)
    .forEach((operation) => showAddedOperation(operation, addOperation(operation)));
}

// Если такая операция уже есть, не списывает повторно без согласия
function offerDuplicate(operation) {
  const message = addChatMessage(
    "assistant",
    t("Похоже, это уже записано: {summary}", { summary: describeOperation(operation) }),
  );
  const addButton = createButton(t("Добавить всё равно"), () => {
    addButton.remove();
    showAddedOperation(operation, addOperation(operation));
  });
  message.append(addButton);
  scrollChat();
}

// Уменьшает фото перед отправкой: так быстрее и дешевле; возвращает JPEG в виде data URL
async function shrinkPhoto(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

// Записывает операции, прочитанные с фото, и запоминает это в переписке
function applyReceipt(reply, found) {
  if (!found.length) {
    setMessageText(
      reply,
      t("Не смог прочитать сумму. Сфотографируйте чек целиком при хорошем свете или напишите сумму текстом."),
    );
    return;
  }

  const summary = found.map(describeOperation).join("; ");
  setMessageText(reply, t("Прочитал чек."));
  chatHistory.push(
    { role: "user", text: "Отправил фото чека." },
    { role: "assistant", text: `По чеку: ${summary}` },
  );
  markDuplicates(found).forEach(({ isDuplicate, ...operation }) => {
    if (isDuplicate) {
      offerDuplicate(operation);
    } else {
      showAddedOperation(operation, addOperation(operation));
    }
  });
}

// Показывает фото в чате, отправляет его на распознавание и списывает сумму
async function sendPhoto() {
  const [file] = photoInput.files;
  photoInput.value = "";
  if (!file || photoButton.disabled) {
    return;
  }

  setChatBusy(true);
  const message = addChatMessage("user", t("Фото чека"));
  let image = "";
  try {
    image = await shrinkPhoto(file);
  } catch (error) {
    setMessageText(message, t("Не удалось открыть картинку. Подойдут JPG и PNG."));
    setChatBusy(false);
    return;
  }

  const preview = document.createElement("img");
  preview.alt = t("Фото чека");
  preview.addEventListener("load", scrollChat);
  preview.src = image;
  message.prepend(preview);
  const reply = addChatMessage("assistant", t("Читаю чек…"));

  try {
    const body = JSON.stringify({ image, categories: CATEGORIES, today: getToday() });
    const response = await requestAssistant("/receipt", "application/json", body);
    const { operations: found } = await response.json();
    applyReceipt(reply, found.map(parseServerOperation).filter(Boolean));
  } catch (error) {
    setMessageText(reply, describeError(error));
  }
  setChatBusy(false);
}

// Помечает операции, которые уже есть в бюджете (та же дата, тип и сумма)
function markDuplicates(found) {
  const getKey = ({ date, type, amount }) => `${date}|${type}|${amount}`;
  const existing = new Map();
  operations.forEach((operation) => {
    existing.set(getKey(operation), (existing.get(getKey(operation)) || 0) + 1);
  });

  return found.map((operation) => {
    const left = existing.get(getKey(operation)) || 0;
    if (left) {
      existing.set(getKey(operation), left - 1);
    }
    return { ...operation, isDuplicate: left > 0 };
  });
}

// Создаёт строку предпросмотра с флажком; повторы по умолчанию не отмечены
function createImportRow(operation) {
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = !operation.isDuplicate;

  const details = [formatDate(operation.date), operation.isDuplicate ? t("уже есть в бюджете") : ""];
  const info = createNode("div", "operation-info");
  info.append(
    createNode("div", "operation-category", getCategoryTitle(operation)),
    createNode("div", "operation-date", details.filter(Boolean).join(" · ")),
    createNode("div", "operation-note", operation.note),
  );

  const row = createNode("label", "import-row");
  row.append(checkbox, info, createAmount(operation));
  const item = document.createElement("li");
  item.append(row);
  return item;
}

// Убирает предпросмотр и забывает найденные операции
function closeImportPreview() {
  foundOperations = [];
  importList.replaceChildren();
  importPreview.hidden = true;
}

// Показывает найденные в выписке операции и их суммы для сверки с банком
function showImportPreview(found, skipped) {
  foundOperations = markDuplicates(found);
  const { income, expense } = calcTotals(foundOperations);
  const duplicates = foundOperations.filter(({ isDuplicate }) => isDuplicate).length;

  importStatus.textContent =
    t("Найдено операций: {found}. Поступления {income}, списания {expense}. Уже есть в бюджете: {duplicates}. Не удалось разобрать: {skipped}.", {
      found: found.length,
      income: formatMoney(income),
      expense: formatMoney(expense),
      duplicates,
      skipped,
    });
  importList.replaceChildren(...foundOperations.map(createImportRow));
  importPreview.hidden = found.length === 0;
}

// Читает файл в виде строки base64, чтобы отправить его в JSON
function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result.split(",")[1]));
    reader.addEventListener("error", () => reject(new Error(t("не удалось прочитать файл"))));
    reader.readAsDataURL(file);
  });
}

// Отправляет выбранную выписку на разбор и показывает результат
async function handleImportFile() {
  const [file] = importFile.files;
  if (!file) {
    return;
  }

  closeImportPreview();
  importUndo.hidden = true;
  importFile.disabled = true;
  importStatus.textContent = t("Разбираю выписку…");

  try {
    const body = JSON.stringify({
      name: file.name,
      file: await readAsBase64(file),
      categories: CATEGORIES,
    });
    const response = await requestAssistant("/import", "application/json", body);
    const { operations: found, skipped } = await response.json();
    showImportPreview(found.map(parseServerOperation).filter(Boolean), skipped);
  } catch (error) {
    importStatus.textContent = describeError(error);
  }
  importFile.disabled = false;
  importFile.value = "";
}

// Добавляет в бюджет отмеченные операции из выписки одним действием
function confirmImport() {
  const checked = [...importList.querySelectorAll("input")].map((input) => input.checked);
  importedIds = [];

  foundOperations
    .filter((operation, index) => checked[index])
    .forEach(({ isDuplicate, ...operation }) => {
      const id = createId();
      operations.push({ id, ...operation });
      importedIds.push(id);
    });

  updateData();
  closeImportPreview();
  importUndo.hidden = importedIds.length === 0;
  importStatus.textContent = t("Добавлено операций: {n}.", { n: importedIds.length });
}

// Отменяет импорт: удаляет только что добавленные из выписки операции
function undoImport() {
  if (importedIds.includes(editingId)) {
    resetForm();
  }
  operations = operations.filter(({ id }) => !importedIds.includes(id));
  importedIds = [];
  updateData();
  importUndo.hidden = true;
  importStatus.textContent = t("Импорт отменён.");
}

// Озвучивает ответ голосом; в чате показывается только текст
async function speakReply(text) {
  try {
    const response = await requestAssistant("/speak", "application/json", JSON.stringify({ text }));
    await playAudio(await response.blob()).catch(() => {});
  } catch (error) {
    addChatMessage("assistant", t("Не удалось озвучить ответ. {error}", { error: describeError(error) }));
  }
}

// Отправляет переписку и данные бюджета; на голосовое сообщение (isVoice) отвечает голосом
async function askAssistant(question, isVoice = false) {
  if (!question || chatButton.disabled) {
    return;
  }

  // Голосовое сообщение пользователя уже показано в чате
  if (!isVoice) {
    addChatMessage("user", question);
  }
  const reply = addChatMessage("assistant", t("Печатает…"));
  const messages = [...chatHistory, { role: "user", text: question }];
  const data = { today: getToday(), operations, limit, regulars, categories: CATEGORIES };
  setChatBusy(true);

  try {
    const response = await requestAssistant(
      "/chat",
      "application/json",
      JSON.stringify({ messages, data }),
    );
    const result = await response.json();
    setMessageText(reply, result.answer);
    chatHistory = [...messages, { role: "assistant", text: result.answer }];
    applyAssistantOperations(result.added || []);
    if (isVoice) {
      await speakReply(result.answer);
    }
  } catch (error) {
    setMessageText(reply, describeError(error));
  }
  setChatBusy(false);
}

// Переводит голосовое сообщение в текст, показывает только текст и отправляет ассистенту
async function sendVoice(recording) {
  const message = addChatMessage("user", t("Распознаю…"));
  setChatBusy(true);
  let text = "";

  try {
    const response = await requestAssistant("/transcribe", recording.type, recording);
    ({ text } = await response.json());
    setMessageText(message, text || t("Не расслышал. Повторите, пожалуйста."));
  } catch (error) {
    setMessageText(message, describeError(error));
  }

  setChatBusy(false);
  askAssistant(text, true);
}

// Переключает строку ввода и строку записи
function showRecordingBar(isRecording) {
  chatForm.hidden = isRecording;
  recordingBar.hidden = !isRecording;
}

// Начинает запись с микрофона и показывает, сколько секунд она идёт
async function startRecording() {
  setChatBusy(true);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const current = new MediaRecorder(stream);
    const chunks = [];
    const startedAt = Date.now();
    const showTime = () => {
      const passed = Date.now() - startedAt;
      const seconds = String(Math.floor(passed / 1000) % 60).padStart(2, "0");
      recordTime.textContent = t("● Запись {time}", { time: `${Math.floor(passed / 60000)}:${seconds}` });
      // Защита от забытой записи: через минуту она отправляется сама
      if (passed >= MAX_RECORDING_MS) {
        stopRecording(true);
      }
    };
    const timer = setInterval(showTime, 250);

    current.addEventListener("dataavailable", (event) => chunks.push(event.data));
    current.addEventListener("stop", () => {
      clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      recorder = null;
      showRecordingBar(false);
      setChatBusy(false);
      if (shouldSendRecording) {
        sendVoice(new Blob(chunks, { type: current.mimeType }));
      }
    });
    current.start();
    recorder = current;
    showTime();
    showRecordingBar(true);
  } catch (error) {
    addChatMessage("assistant", t("Не удалось включить микрофон. Разрешите доступ к нему в браузере."));
    setChatBusy(false);
  }
}

// Заканчивает запись: send = true — отправить, false — удалить
function stopRecording(send) {
  if (recorder && recorder.state === "recording") {
    shouldSendRecording = send;
    recorder.stop();
  }
}

// Как в мессенджерах: пока поле пустое — микрофон, когда есть текст — кнопка отправки
function updateChatButtons() {
  const hasText = chatInput.value.trim() !== "";
  chatButton.hidden = !hasText;
  voiceButton.hidden = hasText;
}

// Отправляет сообщение из поля ввода
function handleChatSubmit(event) {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!chatButton.disabled) {
    chatInput.value = "";
    updateChatButtons();
    askAssistant(question);
  }
}

// Открывает плавающее окно (второе при этом закрывается) и ставит курсор в поле ввода
function openPopup(name) {
  Object.entries(popups).forEach(([key, { panel, toggle }]) => {
    const isOpen = key === name;
    panel.hidden = !isOpen;
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
  popups[name].focus().focus();
  if (name === "assistant") {
    scrollChat();
  }
}

// Закрывает плавающее окно и возвращает фокус на его кнопку
function closePopup(name) {
  const { panel, toggle } = popups[name];
  if (!panel.hidden) {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }
}

// Открывает окно, если оно закрыто, и закрывает, если открыто
function togglePopup(name) {
  if (popups[name].panel.hidden) {
    openPopup(name);
  } else {
    closePopup(name);
  }
}

// Показывает внизу экрана сообщение; undo — что сделать по кнопке «Отменить»
function showToast(text, undo = null) {
  toastText.textContent = text;
  toastUndo.hidden = !undo;
  toastUndoAction = undo;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 5000);
}

// Рисует плашки категорий для выбранного типа операции
function renderQuickCategories() {
  const chips = CATEGORIES[quickType].map((name) => {
    const chip = createNode("button", "quick-chip");
    chip.type = "button";
    chip.setAttribute("aria-pressed", String(name === quickCategory));
    chip.append(createNode("span", "quick-chip-icon", CATEGORY_ICONS[name] || "•"), createNode("span", "", t(name)));
    chip.addEventListener("click", () => {
      quickCategory = name;
      renderQuickCategories();
      quickAmount.focus();
    });
    return chip;
  });
  quickCategories.replaceChildren(...chips);
}

// Переключает «Расход / Доход»: меняет знак, цвет, категории и подпись кнопки
function setQuickType(type) {
  quickType = type;
  quickCategory = CATEGORIES[type][0];
  quickTypeButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.type === type)));
  quickPanel.dataset.type = type;
  quickSign.textContent = getSign(type);
  quickSubmit.textContent = type === "income" ? t("Записать доход") : t("Записать расход");
  renderQuickCategories();
}

// Прибавляет к сумме быструю сумму с кнопки (+500, +1 000…)
function addQuickPreset(value) {
  const current = parseAmount(quickAmount.value);
  quickAmount.value = String(roundMoney(current + value));
  quickError.textContent = "";
  quickAmount.focus();
}

// Записывает операцию из быстрой формы; окно остаётся открытым для следующей покупки
function handleQuickSubmit(event) {
  event.preventDefault();
  const amount = parseAmount(quickAmount.value);
  if (!amount) {
    quickError.textContent = t("Введите сумму, например 1500");
    quickAmount.focus();
    return;
  }

  const operation = {
    type: quickType,
    amount,
    category: quickCategory,
    customName: "",
    date: quickDate.value || getToday(),
    note: quickNote.value.trim(),
  };
  const id = addOperation(operation);
  showToast(t("Записано: {summary}", { summary: `${getSign(quickType)}${formatMoney(amount)} · ${t(quickCategory)}` }), () => deleteOperation(id));

  quickError.textContent = "";
  quickAmount.value = "";
  quickNote.value = "";
  quickAmount.focus();
}

// Открывает выбранную вкладку и отмечает её кнопку
function showTab(selectedTab) {
  tabs.forEach(({ button, view }) => {
    view.hidden = button !== selectedTab;
    button.setAttribute("aria-pressed", String(button === selectedTab));
  });
  viewTitle.textContent = selectedTab.dataset.title;
  window.scrollTo(0, 0);
}

// Перерисовывает все части страницы: главную, выписку и статистику
function render() {
  const monthOperations = filterByMonth(operations, getSelectedMonth());
  const totals = calcTotals(monthOperations);

  renderList(monthOperations);
  renderTotals(totals);
  renderTrend(monthOperations, getSelectedMonth());
  incomeCount.textContent = countOperations(monthOperations.filter(({ type }) => type === "income").length);
  expenseCount.textContent = countOperations(monthOperations.filter(({ type }) => type === "expense").length);
  renderLimit(totals.expense);
  monthReports.forEach((view) => renderReport(view, monthOperations));
  renderRegulars();
  renderHistory();
  renderStats();
  renderCalendar();
}

// Обрабатывает отправку формы: сохраняет изменения, добавляет операцию или регулярную операцию
function handleSubmit(event) {
  event.preventDefault();
  const data = readForm();

  if (!data) {
    return;
  }

  if (editingId !== null) {
    saveOperation(data);
  } else if (repeatSelect.value) {
    const rule = readRepeat(data.date);
    if (!rule) {
      return;
    }
    addRegular(data, rule);
  } else {
    addOperation(data);
  }
  resetForm();
}

// Проверяет введённый лимит, сохраняет его и пересчитывает остаток
function handleLimitInput() {
  const value = parseAmount(limitInput.value);

  if (!value && limitInput.value.trim() !== "") {
    limitError.textContent = t("Лимит должен быть положительным числом");
    return;
  }

  limitError.textContent = "";
  limit = value;
  saveLimit();
  render();
}

form.addEventListener("submit", handleSubmit);
typeSelect.addEventListener("change", updateCategoryOptions);
categorySelect.addEventListener("change", updateCustomField);
repeatSelect.addEventListener("change", updateRepeatFields);
dateInput.addEventListener("input", updateMonthModes);
endSelect.addEventListener("change", updateEndFields);
cancelButton.addEventListener("click", resetForm);
monthInput.addEventListener("input", render);
limitInput.addEventListener("input", handleLimitInput);
themeButton.addEventListener("click", toggleTheme);
tabs.forEach(({ button }) => button.addEventListener("click", () => showTab(button)));
historyFrom.addEventListener("input", renderHistory);
historyTo.addEventListener("input", renderHistory);
historyType.addEventListener("input", renderHistory);
downloadButton.addEventListener("click", downloadStatement);
importFile.addEventListener("change", handleImportFile);
importConfirm.addEventListener("click", confirmImport);
importCancel.addEventListener("click", () => {
  closeImportPreview();
  importStatus.textContent = "";
});
importUndo.addEventListener("click", undoImport);
window.addEventListener("afterprint", finishPrint);
statsFrom.addEventListener("input", renderStats);
statsTo.addEventListener("input", renderStats);
statsUnit.addEventListener("input", renderStats);
calendarMonth.addEventListener("input", renderCalendar);
chatForm.addEventListener("submit", handleChatSubmit);
chatInput.addEventListener("input", updateChatButtons);
voiceButton.addEventListener("click", startRecording);
recordCancel.addEventListener("click", () => stopRecording(false));
recordSend.addEventListener("click", () => stopRecording(true));
photoButton.addEventListener("click", () => photoInput.click());
photoInput.addEventListener("change", sendPhoto);
promoButton.addEventListener("click", () => openPopup("assistant"));
quickToggle.addEventListener("click", () => togglePopup("quick"));
assistantToggle.addEventListener("click", () => togglePopup("assistant"));
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => closePopup(button.dataset.close));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    Object.keys(popups).forEach(closePopup);
  }
});
quickTypeButtons.forEach((button) => button.addEventListener("click", () => setQuickType(button.dataset.type)));
quickForm.querySelectorAll("[data-add]").forEach((button) => {
  button.addEventListener("click", () => addQuickPreset(Number(button.dataset.add)));
});
quickAmount.addEventListener("input", () => {
  quickError.textContent = "";
});
quickForm.addEventListener("submit", handleQuickSubmit);
toastUndo.addEventListener("click", () => {
  if (toastUndoAction) {
    toastUndoAction();
    showToast(t("Запись отменена"));
  }
});
chatSuggestions.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", () => askAssistant(button.textContent));
});

applyTheme(localStorage.getItem(THEME_KEY));
monthInput.value = getToday().slice(0, 7);
calendarMonth.value = getToday().slice(0, 7);
limitInput.value = limit || "";
resetForm();
quickDate.value = getToday();
setQuickType("expense");
if (applyRegulars()) {
  saveData();
}
render();
