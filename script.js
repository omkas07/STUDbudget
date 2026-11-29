"use strict";

const STORAGE_KEY = "budget_umirzakov";
const LIMIT_KEY = "limit_umirzakov";
const THEME_KEY = "theme_umirzakov";
const REGULAR_KEY = "regular_umirzakov";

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

const form = document.getElementById("operation-form");
const formTitle = document.getElementById("form-title");
const typeSelect = document.getElementById("type");
const amountInput = document.getElementById("amount");
const amountError = document.getElementById("amount-error");
const categorySelect = document.getElementById("category");
const dateInput = document.getElementById("date");
const dateError = document.getElementById("date-error");
const noteInput = document.getElementById("note");
const regularField = document.getElementById("regular-field");
const repeatSelect = document.getElementById("repeat");
const everyField = document.getElementById("every-field");
const everyLabel = document.getElementById("every-label");
const everyInput = document.getElementById("every");
const everyError = document.getElementById("every-error");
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
const reportEmpty = document.getElementById("report-empty");
const reportContent = document.getElementById("report-content");
const categoryRows = document.getElementById("category-rows");
const chart = document.getElementById("chart");
const legend = document.getElementById("legend");
const themeButton = document.getElementById("theme-button");

let operations = loadList(STORAGE_KEY);
let regulars = loadList(REGULAR_KEY).filter((regular) => regular.start);
let limit = loadLimit();
let editingId = null;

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
  themeButton.textContent = isDark ? "Светлая тема" : "Тёмная тема";
}

// Переключает тему и запоминает выбор в localStorage
function toggleTheme() {
  const theme = document.documentElement.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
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

// Считает дату следующего повтора от начальной даты и числа уже созданных операций
function getRegularDate({ start, unit, every, count }) {
  const [year, month, day] = start.split("-").map(Number);
  const step = every * count;

  if (unit === "day" || unit === "week") {
    const days = unit === "week" ? step * 7 : step;
    return formatInputDate(new Date(year, month - 1, day + days));
  }

  // В коротком месяце берётся его последний день
  const monthIndex = month - 1 + (unit === "year" ? step * 12 : step);
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return formatInputDate(new Date(year, monthIndex, Math.min(day, lastDay)));
}

// Переводит дату из ГГГГ-ММ-ДД в привычный вид ДД.ММ.ГГГГ
function formatDate(date) {
  return date.split("-").reverse().join(".");
}

// Разделяет разряды и добавляет знак тенге: 42000 → «42 000 ₸»
function formatMoney(amount) {
  return amount.toLocaleString("ru-RU") + " ₸";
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
  const options = CATEGORIES[typeSelect.value].map((name) => new Option(name));
  categorySelect.replaceChildren(...options);
}

// Показывает поле интервала, только если выбран повтор
function updateRepeatFields() {
  const unit = REPEAT_UNITS[repeatSelect.value];
  everyField.hidden = !unit;
  everyLabel.textContent = unit ? `Раз в сколько ${unit.plural}` : "";
  everyError.textContent = "";
}

// Возвращает форму в режим добавления с сегодняшней датой
function resetForm() {
  editingId = null;
  form.reset();
  dateInput.value = getToday();
  amountError.textContent = "";
  dateError.textContent = "";
  formTitle.textContent = "Новая операция";
  submitButton.textContent = "Добавить";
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

  amountError.textContent = isAmountValid ? "" : "Введите положительное число, например 1500";
  dateError.textContent = date ? "" : "Укажите дату";

  if (!isAmountValid || !date) {
    return null;
  }

  return {
    type: typeSelect.value,
    amount,
    category: categorySelect.value,
    date,
    note: noteInput.value.trim(),
  };
}

// Читает настройки повтора; при ошибке выводит её и возвращает null
function readRepeat(start) {
  const every = Number(everyInput.value);
  const today = getToday();
  const yearAgo = `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`;
  const isEveryValid = Number.isInteger(every) && every >= 1 && every <= 365;
  const isTooOld = start < yearAgo;

  everyError.textContent = isEveryValid ? "" : "Введите целое число от 1 до 365";
  dateError.textContent = isTooOld ? "Повтор можно начать не раньше, чем год назад" : "";

  return isEveryValid && !isTooOld ? { unit: repeatSelect.value, every } : null;
}

// Возвращает новый id, который не совпадает с id уже записанных операций
function createId() {
  return operations.reduce((id, operation) => Math.max(id, operation.id + 1), Date.now());
}

// Добавляет новую операцию в массив
function addOperation(data) {
  operations.push({ id: createId(), ...data });
  updateData();
}

// Создаёт операции по регулярным правилам, дата которых уже наступила
function applyRegulars() {
  const today = getToday();
  let isAdded = false;

  regulars.forEach((regular) => {
    const { type, amount, category, note } = regular;
    let date = getRegularDate(regular);

    while (date <= today) {
      operations.push({ id: createId(), type, amount, category, date, note });
      regular.count += 1;
      date = getRegularDate(regular);
      isAdded = true;
    }
  });

  return isAdded;
}

// Запоминает регулярное правило и сразу создаёт по нему наступившие операции
function addRegular({ date, ...data }, repeat) {
  regulars.push({ id: createId(), ...data, ...repeat, start: date, count: 0 });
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
  amountInput.value = operation.amount;
  dateInput.value = operation.date;
  noteInput.value = operation.note;
  formTitle.textContent = "Редактирование операции";
  submitButton.textContent = "Сохранить";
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

// Складывает расходы по категориям и сортирует по убыванию суммы
function groupByCategory(list) {
  const sums = {};

  list
    .filter((operation) => operation.type === "expense")
    .forEach((operation) => {
      sums[operation.category] = roundMoney((sums[operation.category] || 0) + operation.amount);
    });

  return Object.entries(sums)
    .map(([name, sum]) => ({ name, sum }))
    .sort((a, b) => b.sum - a.sum);
}

// Возвращает цвет категории: переменная --chart-N по её номеру в списке расходов
function getCategoryColor(name) {
  return `var(--chart-${CATEGORIES.expense.indexOf(name) + 1}, var(--muted))`;
}

// Создаёт элемент с классом и безопасно записанным текстом
function createNode(tag, className, text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

// Создаёт кнопку с обработчиком нажатия
function createButton(text, onClick) {
  const button = createNode("button", "button button-secondary", text);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

// Создаёт блок суммы: доход зелёный со знаком «+», расход красный со знаком «−»
function createAmount({ type, amount }) {
  const isIncome = type === "income";
  const sign = isIncome ? "+" : "−";
  return createNode(
    "div",
    `operation-amount ${isIncome ? "income" : "expense"}`,
    sign + formatMoney(amount),
  );
}

// Создаёт строку списка для одной операции
function createOperationItem(operation) {
  const info = createNode("div", "operation-info");
  info.append(
    createNode("div", "operation-category", operation.category),
    createNode("div", "operation-date", formatDate(operation.date)),
    createNode("div", "operation-note", operation.note),
  );

  const actions = createNode("div", "actions");
  actions.append(
    createButton("Изменить", () => startEdit(operation.id)),
    createButton("Удалить", () => deleteOperation(operation.id)),
  );

  const item = createNode("li", "operation");
  item.append(info, createAmount(operation), actions);
  return item;
}

// Создаёт строку списка для одного регулярного правила
function createRegularItem(regular) {
  const unit = REPEAT_UNITS[regular.unit];
  const period = regular.every === 1 ? unit.once : `Раз в ${regular.every} ${unit.short}`;

  const info = createNode("div", "operation-info");
  info.append(
    createNode("div", "operation-category", regular.category),
    createNode("div", "operation-date", period),
    createNode("div", "operation-date", `Следующая: ${formatDate(getRegularDate(regular))}`),
    createNode("div", "operation-note", regular.note),
  );

  const actions = createNode("div", "actions");
  actions.append(createButton("Отменить повтор", () => deleteRegular(regular.id)));

  const item = createNode("li", "operation");
  item.append(info, createAmount(regular), actions);
  return item;
}

// Выводит регулярные правила; если их нет, блок скрыт
function renderRegulars() {
  regularSection.hidden = regulars.length === 0;
  regularList.replaceChildren(...regulars.map(createRegularItem));
}

// Выводит список операций (новые даты сверху) или подсказку, если он пуст
function renderList(list) {
  const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  operationList.replaceChildren(...sorted.map(createOperationItem));

  listEmpty.hidden = list.length > 0;
  listEmpty.textContent = operations.length
    ? "За выбранный месяц операций нет."
    : "Операций пока нет. Добавьте первую с помощью формы.";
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
    ? `Остаток лимита: ${formatMoney(remaining)}`
    : "Лимит расходов не задан";
  limitWarning.hidden = !isOver;
  limitWarning.textContent = isOver ? `Внимание: лимит превышен на ${formatMoney(-remaining)}!` : "";
  totalsSection.classList.toggle("over-limit", isOver);
}

// Выводит таблицу категорий: сумма и доля от всех расходов
function renderCategories(categories, total) {
  const rows = categories.map(({ name, sum }) => {
    const row = document.createElement("tr");
    row.append(
      createNode("td", "", name),
      createNode("td", "", formatMoney(sum)),
      createNode("td", "", `${Math.round((sum / total) * 100)} %`),
    );
    return row;
  });
  categoryRows.replaceChildren(...rows);
}

// Рисует круговую диаграмму через conic-gradient и легенду к ней
function renderChart(categories, total) {
  let start = 0;
  const sectors = categories.map(({ name, sum }) => {
    const end = start + (sum / total) * 100;
    const sector = `${getCategoryColor(name)} ${start}% ${end}%`;
    start = end;
    return sector;
  });
  chart.style.background = `conic-gradient(${sectors.join(", ")})`;

  const items = categories.map(({ name }) => {
    const marker = createNode("span", "legend-color");
    marker.style.background = getCategoryColor(name);

    const item = document.createElement("li");
    item.append(marker, createNode("span", "", name));
    return item;
  });
  legend.replaceChildren(...items);
}

// Показывает категории с диаграммой или сообщение, что расходов нет
function renderExpenseReport(categories, total) {
  const hasExpenses = categories.length > 0;
  reportEmpty.hidden = hasExpenses;
  reportContent.hidden = !hasExpenses;
  renderCategories(categories, total);
  renderChart(categories, total);
}

// Перерисовывает все части страницы по операциям выбранного месяца
function render() {
  const monthOperations = filterByMonth(operations, getSelectedMonth());
  const totals = calcTotals(monthOperations);

  renderList(monthOperations);
  renderTotals(totals);
  renderLimit(totals.expense);
  renderExpenseReport(groupByCategory(monthOperations), totals.expense);
  renderRegulars();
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
    const repeat = readRepeat(data.date);
    if (!repeat) {
      return;
    }
    addRegular(data, repeat);
  } else {
    addOperation(data);
  }
  resetForm();
}

// Проверяет введённый лимит, сохраняет его и пересчитывает остаток
function handleLimitInput() {
  const value = parseAmount(limitInput.value);

  if (!value && limitInput.value.trim() !== "") {
    limitError.textContent = "Лимит должен быть положительным числом";
    return;
  }

  limitError.textContent = "";
  limit = value;
  saveLimit();
  render();
}

form.addEventListener("submit", handleSubmit);
typeSelect.addEventListener("change", updateCategoryOptions);
repeatSelect.addEventListener("change", updateRepeatFields);
cancelButton.addEventListener("click", resetForm);
monthInput.addEventListener("input", render);
limitInput.addEventListener("input", handleLimitInput);
themeButton.addEventListener("click", toggleTheme);

applyTheme(localStorage.getItem(THEME_KEY));
monthInput.value = getToday().slice(0, 7);
limitInput.value = limit || "";
resetForm();
if (applyRegulars()) {
  saveData();
}
render();
