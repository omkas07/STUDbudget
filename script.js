"use strict";

const STORAGE_KEY = "budget_umirzakov";

const CATEGORIES = {
  income: ["Стипендия", "Подработка", "Помощь семьи", "Другое"],
  expense: ["Еда", "Транспорт", "Связь и интернет", "Учёба", "Развлечения", "Другое"],
};

const form = document.getElementById("operation-form");
const typeSelect = document.getElementById("type");
const amountInput = document.getElementById("amount");
const amountError = document.getElementById("amount-error");
const categorySelect = document.getElementById("category");
const dateInput = document.getElementById("date");
const dateError = document.getElementById("date-error");
const noteInput = document.getElementById("note");
const operationList = document.getElementById("operation-list");
const balanceOutput = document.getElementById("balance");
const incomeOutput = document.getElementById("income-total");
const expenseOutput = document.getElementById("expense-total");

let operations = loadOperations();

// Читает операции из localStorage; если там пусто или битый JSON, возвращает пустой массив
function loadOperations() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

// Сохраняет массив операций в localStorage в виде JSON-строки
function saveOperations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(operations));
}

// Возвращает сегодняшнюю дату по местному времени в формате ГГГГ-ММ-ДД
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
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

// Заполняет список категорий в соответствии с выбранным типом операции
function updateCategoryOptions() {
  const options = CATEGORIES[typeSelect.value].map((name) => new Option(name));
  categorySelect.replaceChildren(...options);
}

// Возвращает форму в исходное состояние с сегодняшней датой
function resetForm() {
  form.reset();
  dateInput.value = getToday();
  amountError.textContent = "";
  dateError.textContent = "";
  updateCategoryOptions();
}

// Читает и проверяет поля формы; при ошибке выводит её под полем и возвращает null
function readForm() {
  const amount = roundMoney(Number(amountInput.value.trim().replace(",", ".")));
  const isAmountValid = Number.isFinite(amount) && amount > 0;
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

// Добавляет новую операцию в массив
function addOperation(data) {
  operations.push({ id: Date.now(), ...data });
  updateData();
}

// Удаляет операцию по её id
function deleteOperation(id) {
  operations = operations.filter((operation) => operation.id !== id);
  updateData();
}

// Сохраняет данные и перерисовывает страницу после любого изменения
function updateData() {
  saveOperations();
  render();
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

// Создаёт строку списка для одной операции
function createOperationItem(operation) {
  const isIncome = operation.type === "income";
  const sign = isIncome ? "+" : "−";

  const info = createNode("div", "operation-info");
  info.append(
    createNode("div", "operation-category", operation.category),
    createNode("div", "operation-date", formatDate(operation.date)),
    createNode("div", "operation-note", operation.note),
  );

  const amount = createNode(
    "div",
    `operation-amount ${isIncome ? "income" : "expense"}`,
    sign + formatMoney(operation.amount),
  );

  const actions = createNode("div", "actions");
  actions.append(createButton("Удалить", () => deleteOperation(operation.id)));

  const item = createNode("li", "operation");
  item.append(info, amount, actions);
  return item;
}

// Выводит список операций, новые даты сверху
function renderList(list) {
  const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  operationList.replaceChildren(...sorted.map(createOperationItem));
}

// Выводит баланс, доходы и расходы
function renderTotals(totals) {
  balanceOutput.textContent = formatMoney(totals.balance);
  balanceOutput.classList.toggle("expense", totals.balance < 0);
  incomeOutput.textContent = formatMoney(totals.income);
  expenseOutput.textContent = formatMoney(totals.expense);
}

// Перерисовывает все части страницы по текущим данным
function render() {
  renderList(operations);
  renderTotals(calcTotals(operations));
}

// Обрабатывает отправку формы
function handleSubmit(event) {
  event.preventDefault();
  const data = readForm();

  if (!data) {
    return;
  }

  addOperation(data);
  resetForm();
}

form.addEventListener("submit", handleSubmit);
typeSelect.addEventListener("change", updateCategoryOptions);

resetForm();
render();
