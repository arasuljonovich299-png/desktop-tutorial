"""Xizmatlar katalogi: nomlar (3 tilda), birlik, narx, AI imkoniyati."""

# kind: docx | pptx | test | soft
# unit: page | slide | question | project
SERVICES = {
    # ---- O'quv va ilmiy ishlar ----
    "diplom": dict(cat="edu", kind="docx", unit="page", price=12000, min=50, max=120, default=60, ai=False,
                   name={"uz": "📕 Diplom (BMI) ishi", "ru": "📕 Дипломная работа", "en": "📕 Graduation thesis"}),
    "kurs": dict(cat="edu", kind="docx", unit="page", price=7000, min=20, max=50, default=30, ai=True,
                 name={"uz": "📗 Kurs ishi", "ru": "📗 Курсовая работа", "en": "📗 Course paper"}),
    "referat": dict(cat="edu", kind="docx", unit="page", price=4000, min=5, max=40, default=15, ai=True,
                    name={"uz": "📄 Referat", "ru": "📄 Реферат", "en": "📄 Essay (referat)"}),
    "test": dict(cat="edu", kind="test", unit="question", price=700, min=10, max=200, default=30, ai=True,
                 name={"uz": "🧪 Testlar", "ru": "🧪 Тесты", "en": "🧪 Tests"}),
    "mustaqil": dict(cat="edu", kind="docx", unit="page", price=4000, min=5, max=30, default=10, ai=True,
                     name={"uz": "📝 Mustaqil ish", "ru": "📝 Самостоятельная работа", "en": "📝 Independent work"}),
    "taqdimot": dict(cat="edu", kind="pptx", unit="slide", price=3000, min=8, max=40, default=15, ai=True,
                     name={"uz": "📊 Taqdimot (slayd)", "ru": "📊 Презентация", "en": "📊 Presentation"}),
    "maqola": dict(cat="edu", kind="docx", unit="page", price=8000, min=3, max=20, default=6, ai=True,
                   name={"uz": "📰 Maqola", "ru": "📰 Статья", "en": "📰 Article"}),
    "tezis": dict(cat="edu", kind="docx", unit="page", price=8000, min=2, max=6, default=3, ai=True,
                  name={"uz": "🗒 Tezis", "ru": "🗒 Тезисы", "en": "🗒 Abstract (thesis)"}),
    "amaliyot": dict(cat="edu", kind="docx", unit="page", price=6000, min=10, max=50, default=20, ai=False,
                     name={"uz": "🗂 Amaliyot hisoboti", "ru": "🗂 Отчёт по практике", "en": "🗂 Internship report"}),
    "dars": dict(cat="edu", kind="docx", unit="page", price=5000, min=3, max=20, default=5, ai=True,
                 name={"uz": "✍️ Dars ishlanmasi", "ru": "✍️ План урока", "en": "✍️ Lesson plan"}),
    "esse": dict(cat="edu", kind="docx", unit="page", price=4000, min=2, max=10, default=3, ai=True,
                 name={"uz": "✒️ Esse (insho)", "ru": "✒️ Эссе", "en": "✒️ Essay"}),
    "keys": dict(cat="edu", kind="docx", unit="page", price=5000, min=2, max=10, default=4, ai=True,
                 name={"uz": "💼 Keys (case study)", "ru": "💼 Кейс (case study)", "en": "💼 Case study"}),
    "glossariy": dict(cat="edu", kind="gloss", unit="term", price=250, min=20, max=150, default=40, ai=True,
                      name={"uz": "📖 Glossariy", "ru": "📖 Глоссарий", "en": "📖 Glossary"}),
    "krossvord": dict(cat="edu", kind="cross", unit="word", price=600, min=10, max=25, default=15, ai=True,
                      name={"uz": "🧩 Krossvord", "ru": "🧩 Кроссворд", "en": "🧩 Crossword"}),
    "rasm": dict(cat="edu", kind="image", unit="image", price=3000, min=1, max=10, default=1, ai=True,
                 name={"uz": "🎨 Rasm (ChatGPT)", "ru": "🎨 Картинка (ChatGPT)", "en": "🎨 Image (ChatGPT)"}),
    # ---- Dasturiy xizmatlar ----
    "website": dict(cat="soft", kind="soft", unit="project", price=0, min=1, max=1, default=1, ai=False,
                    name={"uz": "🌐 Veb-sayt", "ru": "🌐 Веб-сайт", "en": "🌐 Website"}),
    "webapp": dict(cat="soft", kind="soft", unit="project", price=0, min=1, max=1, default=1, ai=False,
                   name={"uz": "🐍 Veb-ilova", "ru": "🐍 Веб-приложение", "en": "🐍 Web app"}),
    "mobile": dict(cat="soft", kind="soft", unit="project", price=0, min=1, max=1, default=1, ai=False,
                   name={"uz": "📱 Mobil ilova", "ru": "📱 Мобильное приложение", "en": "📱 Mobile app"}),
    "tgbot": dict(cat="soft", kind="soft", unit="project", price=0, min=1, max=1, default=1, ai=False,
                  name={"uz": "🤖 Telegram bot", "ru": "🤖 Telegram-бот", "en": "🤖 Telegram bot"}),
}

UNITS = {
    "page": {"uz": "bet", "ru": "стр.", "en": "pages"},
    "slide": {"uz": "slayd", "ru": "слайдов", "en": "slides"},
    "question": {"uz": "savol", "ru": "вопросов", "en": "questions"},
    "project": {"uz": "loyiha", "ru": "проект", "en": "project"},
    "term": {"uz": "atama", "ru": "терминов", "en": "terms"},
    "word": {"uz": "so'z", "ru": "слов", "en": "words"},
    "image": {"uz": "rasm", "ru": "шт.", "en": "images"},
}

# muddat: (kod, kunlar, koeffitsient)
DEADLINES = [
    ("d1", 1, 1.5),
    ("d3", 3, 1.2),
    ("d7", 7, 1.0),
    ("d14", 14, 0.9),
]

WORK_LANGS = {
    "uz_lat": {"uz": "🇺🇿 O'zbek (lotin)", "ru": "🇺🇿 Узбекский (латиница)", "en": "🇺🇿 Uzbek (Latin)"},
    "uz_cyr": {"uz": "🇺🇿 Ўзбек (кирилл)", "ru": "🇺🇿 Узбекский (кириллица)", "en": "🇺🇿 Uzbek (Cyrillic)"},
    "ru": {"uz": "🇷🇺 Rus tili", "ru": "🇷🇺 Русский", "en": "🇷🇺 Russian"},
    "en": {"uz": "🇬🇧 Ingliz tili", "ru": "🇬🇧 Английский", "en": "🇬🇧 English"},
    "kaa": {"uz": "🇺🇿 Qoraqalpoq", "ru": "🇺🇿 Каракалпакский", "en": "🇺🇿 Karakalpak"},
    "kk": {"uz": "🇰🇿 Qozoq", "ru": "🇰🇿 Казахский", "en": "🇰🇿 Kazakh"},
    "ky": {"uz": "🇰🇬 Qirg'iz", "ru": "🇰🇬 Киргизский", "en": "🇰🇬 Kyrgyz"},
    "tg": {"uz": "🇹🇯 Tojik", "ru": "🇹🇯 Таджикский", "en": "🇹🇯 Tajik"},
    "tk": {"uz": "🇹🇲 Turkman", "ru": "🇹🇲 Туркменский", "en": "🇹🇲 Turkmen"},
    "tr": {"uz": "🇹🇷 Turk", "ru": "🇹🇷 Турецкий", "en": "🇹🇷 Turkish"},
    "de": {"uz": "🇩🇪 Nemis", "ru": "🇩🇪 Немецкий", "en": "🇩🇪 German"},
    "fr": {"uz": "🇫🇷 Fransuz", "ru": "🇫🇷 Французский", "en": "🇫🇷 French"},
    "ar": {"uz": "🇸🇦 Arab", "ru": "🇸🇦 Арабский", "en": "🇸🇦 Arabic"},
}

AI_DISCOUNT = 1.0  # darhol (AI) rejim: oddiy narx, muddat qo'shimchasi yo'q


def calc_price(code: str, volume: int, deadline_code: str, mode: str, unit_prices: dict | None = None) -> int:
    s = SERVICES[code]
    if s["cat"] == "soft":
        return 0
    per = (unit_prices or {}).get(code, s["price"])
    coef = next((c for k, _, c in DEADLINES if k == deadline_code), 1.0)
    if mode == "ai":
        coef = AI_DISCOUNT  # AI darhol tayyorlaydi, muddat ahamiyatsiz
    price = per * volume * coef
    return int(round(price / 1000.0) * 1000)


def fmt_sum(n: int) -> str:
    return f"{n:,}".replace(",", " ") + " so'm"


# ---- Balans to'ldirish bonusi (Aqlli Talaba uslubida) ----
DEFAULT_BONUS_TIERS = [[50000, 30], [20000, 25], [10000, 20]]  # [summadan, %] — kattasidan boshlab
