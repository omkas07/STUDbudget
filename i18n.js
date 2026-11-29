"use strict";

// Переводы интерфейса: русский (исходный), казахский и английский.
// Ключ — русская фраза; {name} в ней заменяется значением. Если перевода нет, остаётся русский текст.
// Названия категорий в данных всегда хранятся по-русски, переводится только то, что видно на экране.

const LANG_KEY = "lang_umirzakov";
const LANGS = ["ru", "kk", "en"];
const LOCALES = { ru: "ru-RU", kk: "kk-KZ", en: "en-US" };
const lang = LANGS.includes(localStorage.getItem(LANG_KEY)) ? localStorage.getItem(LANG_KEY) : "ru";
// Если браузер не знает казахскую локаль, числа и даты оформляются по-русски (40 000), а не по-английски
const locale = Intl.NumberFormat.supportedLocalesOf(LOCALES[lang]).length ? LOCALES[lang] : "ru-RU";

// [казахский, английский]
const DICTIONARY = {
  // --- общее и вход ---
  "Бюджет студента": ["Студент бюджеті", "Student Budget"],
  "Язык": ["Тіл", "Language"],
  "Баланс за месяц": ["Айлық баланс", "Monthly balance"],
  "Доходы": ["Кірістер", "Income"],
  "Расходы": ["Шығыстар", "Expenses"],
  "🚕 Такси · −1 500 ₸": ["🚕 Такси · −1 500 ₸", "🚕 Taxi · −1,500 ₸"],
  "Деньги под контролем —<br>от стипендии до <span class=\"auth-tag\">кофе</span>": [
    "Ақша бақылауда —<br>стипендиядан <span class=\"auth-tag\">кофеге</span> дейін",
    "Money under control —<br>from stipend to <span class=\"auth-tag\">coffee</span>",
  ],
  "Вход или регистрация": ["Кіру немесе тіркелу", "Sign in or sign up"],
  "Вход": ["Кіру", "Sign in"],
  "Регистрация": ["Тіркелу", "Sign up"],
  "С возвращением!": ["Қайта қош келдіңіз!", "Welcome back!"],
  "Создать аккаунт": ["Аккаунт құру", "Create an account"],
  "Войдите, чтобы увидеть свой бюджет.": ["Бюджетіңізді көру үшін кіріңіз.", "Sign in to see your budget."],
  "Придумайте логин и пароль — данные будут только вашими.": [
    "Логин мен құпиясөз ойлап табыңыз — деректер тек сіздікі болады.",
    "Choose a username and password — your data stays yours.",
  ],
  "Логин": ["Логин", "Username"],
  "Например, aruzhan": ["Мысалы, aruzhan", "e.g. aruzhan"],
  "Пароль": ["Құпиясөз", "Password"],
  "Не короче 6 символов": ["Кемінде 6 таңба", "At least 6 characters"],
  "Показать пароль": ["Құпиясөзді көрсету", "Show password"],
  "Скрыть пароль": ["Құпиясөзді жасыру", "Hide password"],
  "Повторите пароль": ["Құпиясөзді қайталаңыз", "Repeat the password"],
  "Запомнить меня на этом устройстве": ["Осы құрылғыда мені есте сақтау", "Remember me on this device"],
  "Войти": ["Кіру", "Sign in"],
  "Зарегистрироваться": ["Тіркелу", "Sign up"],
  "Аккаунты и данные хранятся только в этом браузере. Пароль не сохраняется — только его зашифрованный отпечаток.": [
    "Аккаунттар мен деректер тек осы браузерде сақталады. Құпиясөздің өзі сақталмайды — тек оның шифрланған ізі.",
    "Accounts and data are stored only in this browser. The password itself is never saved — only its encrypted fingerprint.",
  ],
  "Логин: от 3 до 20 символов — буквы, цифры, точка, дефис или _": [
    "Логин: 3–20 таңба — әріптер, сандар, нүкте, сызықша немесе _",
    "Username: 3–20 characters — letters, digits, dot, hyphen or _",
  ],
  "Пароль должен быть не короче 6 символов": ["Құпиясөз кемінде 6 таңбадан тұруы керек", "The password must be at least 6 characters"],
  "Пароли не совпадают": ["Құпиясөздер сәйкес келмейді", "The passwords don't match"],
  "Браузер не поддерживает шифрование. Откройте приложение в Chrome или Edge.": [
    "Браузер шифрлауды қолдамайды. Қосымшаны Chrome немесе Edge-де ашыңыз.",
    "This browser doesn't support encryption. Open the app in Chrome or Edge.",
  ],
  "Такой логин уже занят": ["Бұл логин бос емес", "This username is already taken"],
  "Неверный логин или пароль": ["Логин немесе құпиясөз қате", "Wrong username or password"],

  // --- оболочка ---
  "Разделы": ["Бөлімдер", "Sections"],
  "Главная": ["Басты бет", "Home"],
  "История": ["Тарих", "History"],
  "Статистика": ["Статистика", "Statistics"],
  "Календарь": ["Күнтізбе", "Calendar"],
  "Обзор": ["Шолу", "Overview"],
  "Выйти": ["Шығу", "Sign out"],
  "Светлая тема": ["Ашық тақырып", "Light theme"],
  "Тёмная тема": ["Қараңғы тақырып", "Dark theme"],

  // --- главная ---
  "Баланс": ["Баланс", "Balance"],
  "Итоги месяца": ["Ай қорытындысы", "Month summary"],
  "Месяц": ["Ай", "Month"],
  "Баланс по дням месяца": ["Ай күндері бойынша баланс", "Balance by day of the month"],
  "Лимит расходов, ₸": ["Шығыс лимиті, ₸", "Spending limit, ₸"],
  "Не задан": ["Белгіленбеген", "Not set"],
  "Операции за месяц": ["Айдағы операциялар", "This month's transactions"],
  "Новые сверху": ["Жаңалары жоғарыда", "Newest first"],
  "Расходы по категориям": ["Санаттар бойынша шығыстар", "Expenses by category"],
  "Доходы по категориям": ["Санаттар бойынша кірістер", "Income by category"],
  "За выбранный месяц расходов нет — диаграмму строить не из чего.": [
    "Таңдалған айда шығыс жоқ — диаграмма құруға дерек жоқ.",
    "No expenses this month — nothing to chart.",
  ],
  "За выбранный месяц доходов нет — диаграмму строить не из чего.": [
    "Таңдалған айда кіріс жоқ — диаграмма құруға дерек жоқ.",
    "No income this month — nothing to chart.",
  ],
  "За выбранный период расходов нет — диаграмму строить не из чего.": [
    "Таңдалған кезеңде шығыс жоқ — диаграмма құруға дерек жоқ.",
    "No expenses in this period — nothing to chart.",
  ],
  "За выбранный период доходов нет — диаграмму строить не из чего.": [
    "Таңдалған кезеңде кіріс жоқ — диаграмма құруға дерек жоқ.",
    "No income in this period — nothing to chart.",
  ],
  "Категория": ["Санат", "Category"],
  "Сумма": ["Сома", "Amount"],
  "Доля": ["Үлесі", "Share"],
  "Круговая диаграмма расходов по категориям": ["Санаттар бойынша шығыстар диаграммасы", "Pie chart of expenses by category"],
  "Круговая диаграмма доходов по категориям": ["Санаттар бойынша кірістер диаграммасы", "Pie chart of income by category"],
  "Круговая диаграмма расходов за период": ["Кезеңдегі шығыстар диаграммасы", "Pie chart of expenses for the period"],
  "Круговая диаграмма доходов за период": ["Кезеңдегі кірістер диаграммасы", "Pie chart of income for the period"],
  "Спросите <span class=\"promo-tag\">ИИ</span> про свой бюджет": [
    "Бюджетіңіз туралы <span class=\"promo-tag\">ЖИ</span>-ден сұраңыз",
    "Ask <span class=\"promo-tag\">AI</span> about your budget",
  ],
  "Ассистент подскажет, где сэкономить, и запишет трату с голоса.": [
    "Ассистент қайда үнемдеуге болатынын айтады және шығынды дауыспен жазып алады.",
    "The assistant shows where to save and logs spending by voice.",
  ],
  "Открыть ассистента": ["Ассистентті ашу", "Open the assistant"],
  "Остаток лимита: {sum}": ["Лимит қалдығы: {sum}", "Limit left: {sum}"],
  "Лимит расходов не задан": ["Шығыс лимиті белгіленбеген", "No spending limit set"],
  "Внимание: лимит превышен на {sum}!": ["Назар аударыңыз: лимиттен {sum} асып кетті!", "Warning: limit exceeded by {sum}!"],
  "Лимит должен быть положительным числом": ["Лимит оң сан болуы керек", "The limit must be a positive number"],
  "За выбранный месяц операций нет.": ["Таңдалған айда операция жоқ.", "No transactions this month."],
  "Операций пока нет. Добавьте первую с помощью формы.": [
    "Әзірге операция жоқ. Алғашқысын форма арқылы қосыңыз.",
    "No transactions yet. Add your first one with the form.",
  ],

  // --- форма операции ---
  "Новая операция": ["Жаңа операция", "New transaction"],
  "Редактирование операции": ["Операцияны өңдеу", "Edit transaction"],
  "Тип": ["Түрі", "Type"],
  "Расход": ["Шығыс", "Expense"],
  "Доход": ["Кіріс", "Income"],
  "Сумма, ₸": ["Сома, ₸", "Amount, ₸"],
  "Своё название (необязательно)": ["Өз атауыңыз (міндетті емес)", "Custom name (optional)"],
  "Например, Спортзал": ["Мысалы, Спортзал", "e.g. Gym"],
  "Дата": ["Күні", "Date"],
  "Комментарий": ["Түсініктеме", "Comment"],
  "Необязательно": ["Міндетті емес", "Optional"],
  "Повтор": ["Қайталау", "Repeat"],
  "Не повторять": ["Қайталамау", "Don't repeat"],
  "По дням": ["Күндер бойынша", "By day"],
  "По неделям": ["Апталар бойынша", "By week"],
  "По месяцам": ["Айлар бойынша", "By month"],
  "По годам": ["Жылдар бойынша", "By year"],
  "Дни недели (не отмечены — день из даты)": ["Апта күндері (белгіленбесе — күннен алынады)", "Weekdays (none checked — the date's weekday)"],
  "В какой день месяца": ["Айдың қай күні", "Day of the month"],
  "Закончить повтор": ["Қайталауды аяқтау", "End repeat"],
  "Никогда": ["Ешқашан", "Never"],
  "В выбранную дату": ["Таңдалған күні", "On a date"],
  "После нескольких раз": ["Бірнеше реттен кейін", "After a number of times"],
  "Последний день повтора": ["Қайталаудың соңғы күні", "Last repeat date"],
  "Сколько раз всего": ["Барлығы неше рет", "Total number of times"],
  "Добавить": ["Қосу", "Add"],
  "Сохранить": ["Сақтау", "Save"],
  "Отмена": ["Болдырмау", "Cancel"],
  "Изменить": ["Өзгерту", "Edit"],
  "Удалить": ["Жою", "Delete"],
  "Регулярные операции": ["Тұрақты операциялар", "Recurring transactions"],
  "Отменить повтор": ["Қайталауды тоқтату", "Stop repeating"],
  "Следующая: {date}": ["Келесісі: {date}", "Next: {date}"],
  "Введите положительное число, например 1500": ["Оң сан енгізіңіз, мысалы 1500", "Enter a positive number, e.g. 1500"],
  "Укажите дату": ["Күнді көрсетіңіз", "Enter a date"],
  "Введите целое число от 1 до 365": ["1-ден 365-ке дейінгі бүтін сан енгізіңіз", "Enter a whole number from 1 to 365"],
  "Повтор можно начать не раньше, чем год назад": [
    "Қайталауды бір жылдан ерте бастауға болмайды",
    "A repeat can't start more than a year ago",
  ],
  "Введите количество от 1 до 365": ["1-ден 365-ке дейінгі санды енгізіңіз", "Enter a count from 1 to 365"],
  "Укажите дату не раньше первого повтора": ["Бірінші қайталаудан ерте емес күнді көрсетіңіз", "Pick a date no earlier than the first repeat"],
  "Каждый день": ["Күн сайын", "Every day"],
  "Каждую неделю": ["Апта сайын", "Every week"],
  "Каждый месяц": ["Ай сайын", "Every month"],
  "Каждый год": ["Жыл сайын", "Every year"],
  "Раз в {n} дн.": ["{n} күн сайын", "Every {n} days"],
  "Раз в {n} нед.": ["{n} апта сайын", "Every {n} weeks"],
  "Раз в {n} мес.": ["{n} ай сайын", "Every {n} months"],
  "Раз в {n} г.": ["{n} жыл сайын", "Every {n} years"],
  "Раз в сколько дней": ["Неше күн сайын", "Every how many days"],
  "Раз в сколько недель": ["Неше апта сайын", "Every how many weeks"],
  "Раз в сколько месяцев": ["Неше ай сайын", "Every how many months"],
  "Раз в сколько лет": ["Неше жыл сайын", "Every how many years"],
  "{d} числа": ["{d}-күні", "On day {d}"],
  "до {date}": ["{date} дейін", "until {date}"],
  "осталось раз: {n}": ["қалған рет: {n}", "times left: {n}"],
  "Пн": ["Дс", "Mon"],
  "Вт": ["Сс", "Tue"],
  "Ср": ["Ср", "Wed"],
  "Чт": ["Бс", "Thu"],
  "Пт": ["Жм", "Fri"],
  "Сб": ["Сн", "Sat"],
  "Вс": ["Жс", "Sun"],

  // --- категории ---
  "Стипендия": ["Стипендия", "Scholarship"],
  "Подработка": ["Қосымша жұмыс", "Part-time job"],
  "Помощь семьи": ["Отбасы көмегі", "Family support"],
  "Другое": ["Басқа", "Other"],
  "Еда": ["Тамақ", "Food"],
  "Транспорт": ["Көлік", "Transport"],
  "Связь и интернет": ["Байланыс және интернет", "Phone & internet"],
  "Учёба": ["Оқу", "Study"],
  "Развлечения": ["Ойын-сауық", "Entertainment"],

  // --- история и выписка ---
  "Выписка": ["Үзінді көшірме", "Statement"],
  "С даты (пусто — с начала)": ["Басы (бос — ең басынан)", "From (empty — from the start)"],
  "По дату (пусто — до конца)": ["Соңы (бос — соңына дейін)", "To (empty — to the end)"],
  "По дату (пусто — по сегодня)": ["Соңы (бос — бүгінге дейін)", "To (empty — until today)"],
  "Показывать": ["Көрсету", "Show"],
  "Все операции": ["Барлық операциялар", "All transactions"],
  "Только доходы": ["Тек кірістер", "Income only"],
  "Только расходы": ["Тек шығыстар", "Expenses only"],
  "Остаток на начало": ["Бастапқы қалдық", "Opening balance"],
  "Поступления": ["Түсімдер", "Money in"],
  "Списания": ["Шығындар", "Money out"],
  "Остаток на конец": ["Соңғы қалдық", "Closing balance"],
  "Скачать выписку (PDF)": ["Үзінді көшірмені жүктеу (PDF)", "Download statement (PDF)"],
  "Откроется окно печати: выберите в нём «Сохранить как PDF».": [
    "Басып шығару терезесі ашылады: онда «PDF ретінде сақтау» таңдаңыз.",
    "A print dialog will open: choose “Save as PDF”.",
  ],
  "Остаток на конец дня: {sum}": ["Күн соңындағы қалдық: {sum}", "End-of-day balance: {sum}"],
  "Начальная дата позже конечной.": ["Бастапқы күн соңғы күннен кейін тұр.", "The start date is after the end date."],
  "За выбранный период операций нет.": ["Таңдалған кезеңде операция жоқ.", "No transactions in this period."],
  "Выписка по операциям": ["Операциялар бойынша үзінді көшірме", "Transaction statement"],
  "Сформировано приложением «Бюджет студента» по данным, введённым пользователем. Не является банковским документом.": [
    "«Студент бюджеті» қосымшасы пайдаланушы енгізген деректер бойынша жасады. Банк құжаты емес.",
    "Generated by the Student Budget app from user-entered data. Not a bank document.",
  ],
  "с {date}": ["{date} бастап", "from {date}"],
  "с начала учёта": ["есептің басынан", "from the beginning"],
  "по {date}": ["{date} дейін", "to {date}"],
  "по последнюю операцию": ["соңғы операцияға дейін", "to the last transaction"],
  "Период: {start} {end}": ["Кезең: {start} {end}", "Period: {start} {end}"],
  "Сформирована {date}. Показаны: {what}.": ["{date} жасалды. Көрсетілген: {what}.", "Generated on {date}. Showing: {what}."],
  "Выписка {date}": ["Үзінді көшірме {date}", "Statement {date}"],

  // --- статистика ---
  "Группировать": ["Топтастыру", "Group by"],
  "Общий доход": ["Жалпы кіріс", "Total income"],
  "Общий расход": ["Жалпы шығыс", "Total expenses"],
  "Разница": ["Айырма", "Difference"],
  "Средний доход {per}": ["{per} орташа кіріс", "Average income {per}"],
  "Средний расход {per}": ["{per} орташа шығыс", "Average expense {per}"],
  "в день": ["Күніне", "per day"],
  "в неделю": ["Аптасына", "per week"],
  "в месяц": ["Айына", "per month"],
  "Дней в расчёте среднего: {n}": ["Орташаға алынған күндер: {n}", "Days in the average: {n}"],
  "Недель в расчёте среднего: {n}": ["Орташаға алынған апталар: {n}", "Weeks in the average: {n}"],
  "Месяцев в расчёте среднего: {n}": ["Орташаға алынған айлар: {n}", "Months in the average: {n}"],
  "{n}к": ["{n}k", "{n}k"],
  "{n}м": ["{n}M", "{n}M"],

  // --- календарь ---
  "Доходы за месяц": ["Айдағы кірістер", "Income this month"],
  "Расходы за месяц": ["Айдағы шығыстар", "Expenses this month"],
  "Чем темнее зелёный, тем больше доход за день; чем темнее красный, тем больше расход. Нажмите на день, чтобы увидеть операции.": [
    "Жасыл неғұрлым қанық болса, күндік кіріс соғұрлым көп; қызыл неғұрлым қанық болса, шығыс соғұрлым көп. Операцияларды көру үшін күнді басыңыз.",
    "The deeper the green, the more income that day; the deeper the red, the more spending. Click a day to see its transactions.",
  ],
  "{date}: операций нет.": ["{date}: операция жоқ.", "{date}: no transactions."],
  "День не выбран.": ["Күн таңдалмаған.", "No day selected."],

  // --- быстрая запись ---
  "Быстрая запись": ["Жылдам жазба", "Quick entry"],
  "Сумма, категория — и Enter": ["Сома, санат — және Enter", "Amount, category — then Enter"],
  "Закрыть": ["Жабу", "Close"],
  "Тип операции": ["Операция түрі", "Transaction type"],
  "Сумма в тенге": ["Теңгемен сома", "Amount in tenge"],
  "Быстрые суммы": ["Жылдам сомалар", "Quick amounts"],
  "Записать расход": ["Шығысты жазу", "Add expense"],
  "Записать доход": ["Кірісті жазу", "Add income"],
  "Быстро записать расход или доход": ["Шығысты не кірісті жылдам жазу", "Quickly add an expense or income"],
  "Введите сумму, например 1500": ["Соманы енгізіңіз, мысалы 1500", "Enter an amount, e.g. 1500"],
  "Записано: {summary}": ["Жазылды: {summary}", "Saved: {summary}"],
  "Отменено: {summary}": ["Болдырылмады: {summary}", "Undone: {summary}"],
  "Запись отменена": ["Жазба болдырылмады", "Entry undone"],
  "Отменить": ["Болдырмау", "Undo"],

  // --- ассистент ---
  "ИИ-ассистент": ["ЖИ-ассистент", "AI assistant"],
  "Открыть ИИ-ассистента": ["ЖИ-ассистентті ашу", "Open the AI assistant"],
  "Спросите о бюджете или скажите «потратил 500 на такси»": [
    "Бюджет туралы сұраңыз немесе «таксиге 500 жұмсадым» деңіз",
    "Ask about your budget or say “spent 500 on a taxi”",
  ],
  "Можно отправить фото чека (📷) — расход запишется сам. Нужен запущенный сервер (run.bat). Данные, голос и фото отправляются поставщику ИИ.": [
    "Чектің фотосын жіберуге болады (📷) — шығыс өзі жазылады. Іске қосылған сервер қажет (run.bat). Деректер, дауыс және фото ЖИ провайдеріне жіберіледі.",
    "You can send a photo of a receipt (📷) — the expense is logged automatically. Needs the running server (run.bat). Data, voice and photos are sent to the AI provider.",
  ],

  // --- фото чека ---
  "Отправить фото чека": ["Чектің фотосын жіберу", "Send a receipt photo"],
  "Фото чека": ["Чек фотосы", "Receipt photo"],
  "Читаю чек…": ["Чекті оқып жатырмын…", "Reading the receipt…"],
  "Прочитал чек.": ["Чекті оқыдым.", "Receipt read."],
  "Не удалось открыть картинку. Подойдут JPG и PNG.": ["Суретті ашу мүмкін болмады. JPG және PNG жарайды.", "Couldn't open the image. JPG and PNG work."],
  "Не смог прочитать сумму. Сфотографируйте чек целиком при хорошем свете или напишите сумму текстом.": [
    "Соманы оқи алмадым. Чекті жарық жерде толық суретке түсіріңіз немесе соманы мәтінмен жазыңыз.",
    "Couldn't read the amount. Photograph the whole receipt in good light or type the amount.",
  ],
  "Похоже, это уже записано: {summary}": ["Бұл бұрын жазылған сияқты: {summary}", "Looks like this is already saved: {summary}"],
  "Добавить всё равно": ["Бәрібір қосу", "Add anyway"],

  // --- импорт выписки ---
  "Загрузить выписку из банка": ["Банк үзінді көшірмесін жүктеу", "Upload a bank statement"],
  "PDF или CSV из банка. Разбирается программой на вашем компьютере, без ИИ: файл никуда не отправляется. Нужен запущенный сервер (run.bat). Проверьте операции и категории перед добавлением.": [
    "Банктен алынған PDF немесе CSV. Файлды ЖИ-сіз, компьютеріңіздегі бағдарлама талдайды: ол ешқайда жіберілмейді. Іске қосылған сервер қажет (run.bat). Қоспас бұрын операциялар мен санаттарды тексеріңіз.",
    "A PDF or CSV from your bank. It's parsed by a program on your computer, without AI: the file isn't sent anywhere. Needs the running server (run.bat). Check the transactions and categories before adding.",
  ],
  "Файл выписки": ["Үзінді көшірме файлы", "Statement file"],
  "Добавить отмеченные": ["Белгіленгендерді қосу", "Add selected"],
  "Отменить импорт": ["Импортты болдырмау", "Undo import"],
  "уже есть в бюджете": ["бюджетте бар", "already in the budget"],
  "Разбираю выписку…": ["Үзінді көшірмені талдап жатырмын…", "Parsing the statement…"],
  "не удалось прочитать файл": ["файлды оқу мүмкін болмады", "couldn't read the file"],
  "Найдено операций: {found}. Поступления {income}, списания {expense}. Уже есть в бюджете: {duplicates}. Не удалось разобрать: {skipped}.": [
    "Табылған операциялар: {found}. Түсімдер {income}, шығындар {expense}. Бюджетте бар: {duplicates}. Талданбады: {skipped}.",
    "Transactions found: {found}. In {income}, out {expense}. Already in the budget: {duplicates}. Couldn't parse: {skipped}.",
  ],
  "Добавлено операций: {n}.": ["Қосылған операциялар: {n}.", "Transactions added: {n}."],
  "Импорт отменён.": ["Импорт болдырылмады.", "Import undone."],
  "Привет! Я помогу разобраться с бюджетом 👋": ["Сәлем! Бюджетіңізді реттеуге көмектесемін 👋", "Hi! I'll help you sort out your budget 👋"],
  "Где я могу сэкономить?": ["Қайда үнемдей аламын?", "Where can I save money?"],
  "Как дела с бюджетом в этом месяце?": ["Осы айда бюджетім қалай?", "How is my budget this month?"],
  "Сравни расходы с прошлым месяцем": ["Шығыстарды өткен аймен салыстыр", "Compare my spending with last month"],
  "Сообщение": ["Хабарлама", "Message"],
  "Отправить": ["Жіберу", "Send"],
  "Записать голосовое сообщение": ["Дауыстық хабарлама жазу", "Record a voice message"],
  "Удалить запись": ["Жазбаны жою", "Delete the recording"],
  "Отправить голосовое сообщение": ["Дауыстық хабарламаны жіберу", "Send the voice message"],
  "Печатает…": ["Жазып жатыр…", "Typing…"],
  "Распознаю…": ["Танып жатырмын…", "Recognizing…"],
  "Не расслышал. Повторите, пожалуйста.": ["Естімедім. Қайталап айтыңызшы.", "I didn't catch that. Please repeat."],
  "● Запись {time}": ["● Жазба {time}", "● Recording {time}"],
  "Не удалось включить микрофон. Разрешите доступ к нему в браузере.": [
    "Микрофонды қосу мүмкін болмады. Браузерде оған рұқсат беріңіз.",
    "Couldn't turn on the microphone. Allow access to it in your browser.",
  ],
  "Сервер ассистента не запущен. Как запустить, написано в README.md.": [
    "Ассистент сервері іске қосылмаған. Қалай іске қосу керегі README.md-де жазылған.",
    "The assistant server isn't running. See README.md for how to start it.",
  ],
  "Ошибка: {message}": ["Қате: {message}", "Error: {message}"],
  "Не удалось озвучить ответ. {error}": ["Жауапты дыбыстау мүмкін болмады. {error}", "Couldn't voice the reply. {error}"],
};

// Переводит фразу и подставляет значения: t("Остаток лимита: {sum}", { sum: "100 ₸" })
function t(text, values = {}) {
  const translated = lang === "ru" ? text : DICTIONARY[text]?.[LANGS.indexOf(lang) - 1] ?? text;
  return translated.replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match));
}

// «5 операций» / «5 операция» / «5 transactions»
function countOperationsText(count) {
  if (lang === "en") {
    return `${count} ${count === 1 ? "transaction" : "transactions"}`;
  }
  if (lang === "kk") {
    return `${count} операция`;
  }
  const last = count % 10;
  const lastTwo = count % 100;
  if (last === 1 && lastTwo !== 11) {
    return `${count} операция`;
  }
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return `${count} операции`;
  }
  return `${count} операций`;
}

// Названия дней недели по номерам Date.getDay(): воскресенье — 0
const WEEKDAY_NAMES = {
  ru: ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"],
  kk: ["жексенбі", "дүйсенбі", "сейсенбі", "сәрсенбі", "бейсенбі", "жұма", "сенбі"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};
const RU_ENDINGS = ["-е", "-й", "-й", "-я", "-й", "-я", "-я"];
const RU_LAST = ["Последнее", "Последний", "Последний", "Последняя", "Последний", "Последняя", "Последняя"];
const EN_ORDINALS = ["1st", "2nd", "3rd", "4th", "5th"];

// «4-я среда месяца» / «Айдың 4-аптасындағы сәрсенбі» / «4th Wednesday of the month»
function describeMonthWeekdayText(weekday, week, isLast) {
  const name = WEEKDAY_NAMES[lang][weekday];
  if (lang === "en") {
    return `${isLast ? "Last" : EN_ORDINALS[week - 1]} ${name} of the month`;
  }
  if (lang === "kk") {
    return isLast ? `Айдың соңғы аптасындағы ${name}` : `Айдың ${week}-аптасындағы ${name}`;
  }
  return `${isLast ? RU_LAST[weekday] : `${week}${RU_ENDINGS[weekday]}`} ${name} месяца`;
}

// Переводит текст страницы: обычный текст, подсказки, подписи для экранного диктора
function translatePage() {
  document.documentElement.lang = lang;
  document.title = t(document.title);
  if (lang === "ru") {
    return;
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.nodeValue.replace(/\s+/g, " ").trim();
    if (text && DICTIONARY[text]) {
      const [, before, , after] = node.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
      node.nodeValue = before + t(text) + after;
    }
  }

  ["placeholder", "aria-label", "title", "data-title", "data-empty"].forEach((attribute) => {
    document.querySelectorAll(`[${attribute}]`).forEach((element) => {
      element.setAttribute(attribute, t(element.getAttribute(attribute)));
    });
  });

  // Фразы с разметкой внутри (выделенное слово в заголовке) переводятся целиком
  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    element.innerHTML = t(element.innerHTML.replace(/\s+/g, " ").trim());
  });
}

// Переключатели языка: выбор запоминается, страница перезагружается уже на новом языке
function setupLanguageSwitches() {
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    button.addEventListener("click", () => {
      if (button.dataset.lang !== lang) {
        localStorage.setItem(LANG_KEY, button.dataset.lang);
        location.reload();
      }
    });
  });
}

translatePage();
setupLanguageSwitches();
