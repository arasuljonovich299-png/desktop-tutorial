import asyncio
import logging

from aiogram import Bot, Dispatcher, F, Router
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.fsm.storage.memory import MemoryStorage
from aiogram.types import BotCommand, BotCommandScopeChat, Message

from . import db
from .common import UserMiddleware, main_kb
from .config import ADMIN_IDS, BOT_TOKEN
from .handlers import admin, order, payment, start, tools
from .texts import t

PROFILE = {
    "uz": dict(
        name="Javohir Akademik | Diplom • Kurs • Slayd",
        short="🎓 Diplom, kurs ishi, referat, slayd, test, maqola + sayt va Telegram bot. Tez, sifatli, hamyonbop 💯",
        desc=("🎓 Talabalar va o'qituvchilar uchun xizmatlar:\n\n"
              "📕 Diplom (BMI) · 📗 Kurs ishi · 📄 Referat · 🧪 Test · 📝 Mustaqil ish · 📊 Slayd · "
              "📰 Maqola va tezis · 🗂 Amaliyot hisoboti · ✍️ Dars ishlanmasi\n"
              "💻 Veb-sayt · Veb-ilova · Mobil ilova · Telegram bot\n\n"
              "⚡ AI tezkor rejim: bir necha daqiqada, yarim narxda\n"
              "🇺🇿 O'zbek (lotin, kirill) · 🇷🇺 Rus · 🇬🇧 Ingliz\n"
              "💳 Click · Payme · Karta\n\n👇 «Start» ni bosing")),
    "ru": dict(
        name="Javohir Academic | Дипломы • Курсовые",
        short="🎓 Дипломные, курсовые, рефераты, презентации, тесты + сайты и Telegram-боты. Быстро и недорого 💯",
        desc=("🎓 Услуги для студентов и преподавателей:\n\n"
              "📕 Дипломная · 📗 Курсовая · 📄 Реферат · 🧪 Тесты · 📝 Самостоятельная · 📊 Презентация · "
              "📰 Статьи и тезисы · 🗂 Отчёт по практике · ✍️ План урока\n"
              "💻 Сайт · Веб-приложение · Мобильное приложение · Telegram-бот\n\n"
              "⚡ AI-экспресс: за несколько минут и за полцены\n"
              "🇺🇿 Узбекский · 🇷🇺 Русский · 🇬🇧 Английский\n"
              "💳 Click · Payme · Карта\n\n👇 Нажмите «Старт»")),
    "en": dict(
        name="Javohir Academic | Thesis • Essays • Slides",
        short="🎓 Theses, course papers, essays, slides, tests + websites and Telegram bots. Fast and affordable 💯",
        desc=("🎓 Services for students and teachers:\n\n"
              "📕 Thesis · 📗 Course paper · 📄 Essay · 🧪 Tests · 📝 Independent work · 📊 Slides · "
              "📰 Articles · 🗂 Internship report · ✍️ Lesson plan\n"
              "💻 Website · Web app · Mobile app · Telegram bot\n\n"
              "⚡ AI express: in minutes, at half price\n"
              "🇺🇿 Uzbek · 🇷🇺 Russian · 🇬🇧 English\n"
              "💳 Click · Payme · Card\n\n👇 Press «Start»")),
}

COMMANDS = {
    "uz": [("start", "🏠 Bosh menyu"), ("orders", "📦 Buyurtmalarim"), ("prices", "💰 Narxlar"),
           ("support", "💬 Operator"), ("help", "❓ Savol-javob")],
    "ru": [("start", "🏠 Главное меню"), ("orders", "📦 Мои заказы"), ("prices", "💰 Цены"),
           ("support", "💬 Оператор"), ("help", "❓ Вопросы и ответы")],
    "en": [("start", "🏠 Main menu"), ("orders", "📦 My orders"), ("prices", "💰 Prices"),
           ("support", "💬 Support"), ("help", "❓ FAQ")],
}


async def setup_profile(bot: Bot):
    """Bot nomi, tavsifi va buyruqlarini 3 tilda o'rnatadi."""
    for lang, p in PROFILE.items():
        code = None if lang == "uz" else lang  # uz — standart (boshqa tillar uchun)
        try:
            await bot.set_my_name(p["name"], language_code=code)
        except Exception as ex:  # Telegram nom o'zgarishini cheklaydi (flood)
            logging.warning("set_my_name %s: %s", lang, ex)
        try:
            await bot.set_my_description(p["desc"], language_code=code)
            await bot.set_my_short_description(p["short"], language_code=code)
            await bot.set_my_commands([BotCommand(command=c, description=d) for c, d in COMMANDS[lang]],
                                      language_code=code)
        except Exception as ex:
            logging.warning("profile %s: %s", lang, ex)
    for a in ADMIN_IDS:
        try:
            await bot.set_my_commands(
                [BotCommand(command=c, description=d) for c, d in COMMANDS["uz"]] +
                [BotCommand(command="admin", description="🛠 Admin panel")], scope=BotCommandScopeChat(chat_id=a))
        except Exception:
            pass


fallback = Router()


@fallback.message(F.chat.type == "private")
async def use_menu(m: Message, lang):
    await m.answer(t("use_menu", lang), reply_markup=main_kb(lang))


async def main():
    from .config import ROOT
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s",
                        handlers=[logging.StreamHandler(),
                                  logging.FileHandler(ROOT / "data" / "bot.log", encoding="utf-8")])
    if not BOT_TOKEN:
        raise SystemExit(".env faylida BOT_TOKEN yo'q")
    await db.init()
    for a in db.cfg("admins", []) or []:  # paneldan qo'shilgan adminlar
        if a not in ADMIN_IDS:
            ADMIN_IDS.append(a)
    bot = Bot(BOT_TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    dp = Dispatcher(storage=MemoryStorage())
    mw = UserMiddleware()
    dp.message.outer_middleware(mw)
    dp.callback_query.outer_middleware(mw)
    dp.pre_checkout_query.outer_middleware(mw)
    dp.include_routers(admin.router, start.router, order.router, tools.router, payment.router, fallback)
    await setup_profile(bot)
    me = await bot.get_me()
    logging.info("Bot ishga tushdi: @%s", me.username)
    if not ADMIN_IDS:
        from .config import CLAIM_CODE
        logging.warning("ADMIN_IDS bo'sh! Botga shu buyruqni yuboring va admin bo'ling:  /claim %s", CLAIM_CODE)
    from . import humo_watch
    if humo_watch.configured():
        asyncio.create_task(humo_watch.run(bot))
    # bot qayta ishga tushganda chala qolgan AI buyurtmalarni davom ettiramiz
    from .handlers.payment import run_ai
    for o in await db.q("SELECT id FROM orders WHERE status='work' AND mode='ai'", all=True):
        logging.info("Chala qolgan AI buyurtma #%s qayta boshlandi", o["id"])
        asyncio.create_task(run_ai(bot, o["id"]))
    await bot.delete_webhook(drop_pending_updates=False)
    await dp.start_polling(bot, allowed_updates=dp.resolve_used_update_types())


if __name__ == "__main__":
    asyncio.run(main())
