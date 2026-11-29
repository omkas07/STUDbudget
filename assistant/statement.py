"""Импорт банковской выписки без ИИ: из PDF или CSV операции достаются по правилам.

Файл обрабатывается на этом компьютере и никуда не отправляется.
"""

import csv
import io
import re
from datetime import datetime

from pypdf import PdfReader

# Строка операции начинается с даты (перед ней может стоять номер строки)
DATE = r"(\d{2}\.\d{2}\.(?:\d{4}|\d{2})|\d{4}-\d{2}-\d{2})"
LINE_START = re.compile(rf"^\s*(?:\d{{1,4}}\s+)?{DATE}(?!\d)")
ANY_DATE = re.compile(rf"(?<!\d){DATE}(?!\d)(?:\s+\d{{2}}:\d{{2}}(?::\d{{2}})?)?")

# Сумма: знак, число с пробелами между разрядами, копейки и валюта
MONEY = re.compile(
    r"(?<![\w.,])(?P<sign>[+\-−–]\s?)?"
    r"(?P<number>\d{1,3}(?:[   ]\d{3})+|\d+)(?P<cents>[.,]\d{1,2})?(?![\d]|[.,]\d)"
    r"\s*(?P<currency>₸|KZT\b|тг\b|тенге\b)?",
    re.IGNORECASE,
)

# Строки с остатками и итогами — не операции
SUMMARY = re.compile(r"остаток|итого|оборот|входящ|исходящ", re.IGNORECASE)
INCOME_WORDS = re.compile(
    r"пополнен|зачислен|поступлен|стипенд|зарплат|аванс|возврат|к[еэ]шб[еэ]к|перевод от", re.IGNORECASE
)

# Правила проверяются по порядку: сначала точные слова, общие «магазин» и «маркет» — в конце
CATEGORY_RULES = {
    "income": [
        ("Стипендия", r"стипенд"),
        ("Подработка", r"зарплат|аванс|подработ|гонорар|оплата труда"),
        ("Помощь семьи", r"родител|от мамы|от папы|перевод от"),
    ],
    "expense": [
        ("Еда", r"столов|кафе|ресторан|кофе|пицц|бургер|продукт|glovo|wolt|kfc|magnum|dodo"),
        ("Транспорт", r"такси|taxi|yandex\.?\s?go|in ?drive|uber|автобус|on[ai]y|онай|метро|азс|бензин|проезд"),
        ("Связь и интернет", r"beeline|билайн|kcell|activ\b|tele2|altel|казахтелеком|связи|интернет(?!-?\s?магазин)"),
        ("Учёба", r"универ|учеб|книг|курс|обучен|канцтовар|колледж"),
        ("Развлечения", r"кино|cinema|театр|steam|netflix|spotify|youtube|концерт|боулинг"),
        ("Еда", r"магазин|маркет|market|small|супермаркет"),
    ],
}


def parse_date(text):
    """Переводит дату из выписки в ГГГГ-ММ-ДД; для несуществующей даты возвращает None."""
    for pattern in ("%d.%m.%Y", "%d.%m.%y", "%Y-%m-%d"):
        try:
            return datetime.strptime(text, pattern).date().isoformat()
        except ValueError:
            continue
    return None


def to_number(match):
    """Превращает найденную сумму в число со знаком."""
    digits = re.sub(r"\s", "", match["number"])
    value = float(digits + (match["cents"] or "").replace(",", "."))
    return -value if match["sign"] and match["sign"].strip() != "+" else value


def find_amount(text):
    """Выбирает в строке самую похожую на сумму операции запись; None, если суммы нет."""
    best, best_score = None, 0
    for match in MONEY.finditer(text):
        # Знак, валюта и копейки отличают сумму от номера магазина или счёта
        score = 4 * bool(match["currency"]) + 2 * bool(match["cents"]) + bool(match["sign"])
        if score > best_score and to_number(match) != 0:
            best, best_score = match, score
    return best


def guess_category(kind, description, allowed):
    """Определяет категорию по словам в описании; если не получилось — «Другое»."""
    for category, words in CATEGORY_RULES[kind]:
        if category in allowed and re.search(words, description, re.IGNORECASE):
            return category
    return "Другое"


def make_operation(day, amount, has_sign, description, categories):
    """Собирает операцию; без знака у суммы тип определяется по словам описания."""
    if has_sign:
        kind = "income" if amount > 0 else "expense"
    else:
        kind = "income" if INCOME_WORDS.search(description) else "expense"
    return {
        "type": kind,
        "amount": round(abs(amount), 2),
        "category": guess_category(kind, description, categories.get(kind, [])),
        "customName": "",
        "date": day,
        "note": description[:200],
    }


def parse_lines(lines, categories):
    """Разбирает строки текста; возвращает операции и число нераспознанных строк."""
    operations, skipped = [], 0
    for index, line in enumerate(lines):
        start = LINE_START.match(line)
        if not start or SUMMARY.search(line):
            continue

        # Если сумма перенесена ниже, добавляем следующие строки (не больше трёх)
        record = line[start.end() :]
        for extra in lines[index + 1 : index + 4]:
            if find_amount(ANY_DATE.sub(" ", record)) or LINE_START.match(extra):
                break
            record += " " + extra

        record = ANY_DATE.sub(" ", record)
        day, amount = parse_date(start[1]), find_amount(record)
        if not day or not amount:
            skipped += 1
            continue

        description = " ".join(MONEY.sub(lambda m: " " if m["cents"] or m["currency"] else m[0], record).split())
        sign = amount["sign"] is not None
        operations.append(make_operation(day, to_number(amount), sign, description.strip(" -+;|"), categories))
    return operations, skipped


def find_column(header, *words):
    """Номер первой колонки, в названии которой есть одно из слов."""
    for index, title in enumerate(header):
        if any(word in title.lower() for word in words):
            return index
    return None


def parse_csv(text, categories):
    """Разбирает CSV по названиям колонок; без нужных колонок читает его как обычные строки."""
    delimiter = max(";\t,", key=text.split("\n", 1)[0].count)
    rows = [row for row in csv.reader(io.StringIO(text), delimiter=delimiter) if any(row)]
    for number, header in enumerate(rows[:20]):
        date_at = find_column(header, "дата", "date")
        amount_at = find_column(header, "сумма", "amount")
        income_at = find_column(header, "приход", "поступлен", "кредит")
        expense_at = find_column(header, "расход", "списан", "дебет")
        if date_at is not None and (amount_at, income_at, expense_at) != (None, None, None):
            break
    else:
        return parse_lines([" ".join(row) for row in rows], categories)

    note_at = find_column(header, "описан", "детал", "назначен", "операци", "description")
    operations, skipped = [], 0
    for row in rows[number + 1 :]:
        cells = row + [""] * len(header)
        found = ANY_DATE.search(cells[date_at])
        if not found:
            continue

        # Отдельные колонки прихода и расхода сразу задают знак суммы
        amount, has_sign = 0, False
        for column, sign in ((income_at, 1), (expense_at, -1), (amount_at, 0)):
            if column is None or amount:
                continue
            match = MONEY.search(cells[column].strip())
            if match and to_number(match):
                amount = sign * abs(to_number(match)) if sign else to_number(match)
                has_sign = bool(sign) or match["sign"] is not None

        day = parse_date(found[1])
        if not day or not amount:
            skipped += 1
            continue
        description = cells[note_at].strip() if note_at is not None else ""
        operations.append(make_operation(day, amount, has_sign, description, categories))
    return operations, skipped


def import_statement(name, content, categories):
    """Разбирает файл выписки и возвращает {operations, skipped}."""
    if name.lower().endswith(".pdf"):
        text = "\n".join(page.extract_text() or "" for page in PdfReader(io.BytesIO(content)).pages)
    else:
        try:
            text = content.decode("utf-8-sig")
        except UnicodeDecodeError:
            text = content.decode("cp1251")
    if not text.strip():
        raise ValueError("в файле нет текста (возможно, это скан или фотография)")

    if name.lower().endswith(".csv"):
        operations, skipped = parse_csv(text, categories)
    else:
        operations, skipped = parse_lines(text.splitlines(), categories)
    if not operations:
        raise ValueError("не нашёл операций: такой вид выписки программа не понимает")

    operations.sort(key=lambda operation: operation["date"], reverse=True)
    return {"operations": operations, "skipped": skipped}
