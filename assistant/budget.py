"""Расчёты по операциям: чистые функции без ИИ, их вызывают инструменты ассистента."""

from datetime import date, timedelta

DAYS_IN_MONTH = 30.44


def money(value):
    """Округляет сумму до сотых."""
    return round(value, 2)


def clean_operations(raw):
    """Оставляет только правильно заполненные операции из присланного списка."""
    operations = []
    for item in raw if isinstance(raw, list) else []:
        try:
            if item["type"] not in ("income", "expense"):
                continue
            date.fromisoformat(item["date"])
            operations.append(
                {
                    "type": item["type"],
                    "amount": float(item["amount"]),
                    "category": str(item["category"]),
                    "name": str(item.get("customName") or ""),
                    "date": item["date"],
                    "note": str(item.get("note") or ""),
                }
            )
        except (KeyError, TypeError, ValueError):
            continue
    return operations


def in_period(operations, date_from="", date_to=""):
    """Отбирает операции за период; пустая граница означает «без ограничения»."""
    return [
        item
        for item in operations
        if (not date_from or item["date"] >= date_from)
        and (not date_to or item["date"] <= date_to)
    ]


def in_month(operations, month):
    """Отбирает операции одного месяца в формате ГГГГ-ММ."""
    return [item for item in operations if item["date"].startswith(month)]


def totals(operations):
    """Считает доходы, расходы и разницу между ними."""
    income = sum(item["amount"] for item in operations if item["type"] == "income")
    expense = sum(item["amount"] for item in operations if item["type"] == "expense")
    return {"income": money(income), "expense": money(expense), "balance": money(income - expense)}


def by_category(operations, kind="expense"):
    """Суммы и доли по категориям, по убыванию суммы."""
    sums = {}
    for item in operations:
        if item["type"] == kind:
            sums[item["category"]] = sums.get(item["category"], 0) + item["amount"]
    total = sum(sums.values())
    return [
        {"category": name, "sum": money(value), "share_percent": round(value / total * 100, 1)}
        for name, value in sorted(sums.items(), key=lambda pair: -pair[1])
    ]


def by_month(operations):
    """Доходы и расходы по каждому месяцу в порядке времени."""
    months = sorted({item["date"][:7] for item in operations})
    return [{"month": month, **totals(in_month(operations, month))} for month in months]


def statistics(operations, today, date_from="", date_to=""):
    """Итоги и средние за день, неделю и месяц (пустые периоды тоже учитываются)."""
    for value in (date_from, date_to):
        if value:
            date.fromisoformat(value)  # неверный формат даты вызовет ValueError
    period = in_period(operations, date_from, date_to)
    if not period:
        return {"message": "За этот период операций нет."}

    start = date.fromisoformat(date_from or min(item["date"] for item in period))
    end = date.fromisoformat(date_to or max(today, max(item["date"] for item in period)))
    counts = {
        "day": (end - start).days + 1,
        "week": ((end - timedelta(end.weekday())) - (start - timedelta(start.weekday()))).days // 7 + 1,
        "month": (end.year - start.year) * 12 + end.month - start.month + 1,
    }
    result = totals(period)
    return {
        "from": start.isoformat(),
        "to": end.isoformat(),
        **result,
        "averages": {
            unit: {
                "periods_counted": count,
                "income": money(result["income"] / count),
                "expense": money(result["expense"] / count),
            }
            for unit, count in counts.items()
        },
        "months": by_month(period),
        "expense_categories": by_category(period),
    }


def recurring_payments(raw):
    """Регулярные операции с примерной суммой в месяц."""
    per_month = {"day": DAYS_IN_MONTH, "week": DAYS_IN_MONTH / 7, "month": 1, "year": 1 / 12}
    payments = []
    for rule in raw if isinstance(raw, list) else []:
        try:
            times = len(rule.get("weekdays") or [1]) if rule["unit"] == "week" else 1
            monthly = float(rule["amount"]) * times * per_month[rule["unit"]] / int(rule["every"])
            payments.append(
                {
                    "type": rule["type"],
                    "category": rule["category"],
                    "name": rule.get("customName") or "",
                    "note": rule.get("note") or "",
                    "amount": float(rule["amount"]),
                    "repeat": f"every {rule['every']} {rule['unit']}",
                    "next_date": rule.get("next", ""),
                    "approx_per_month": money(monthly),
                }
            )
        except (KeyError, TypeError, ValueError, ZeroDivisionError):
            continue
    return payments
