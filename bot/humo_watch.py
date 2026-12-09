"""@HUMOcardbot xabarlarini avtomatik o'qish (ixtiyoriy).

Sizning shaxsiy Telegram akkauntingiz orqali FAQAT @HUMOcardbot chatini kuzatadi:
pul tushgani haqida xabar kelsa, uni income.handle_income ga beradi.
Boshqa chatlarni o'qimaydi va hech narsa yubormaydi.

Ulash: .env ga TG_API_ID va TG_API_HASH yozing, so'ng humo_login.bat ni ishga tushirib bir marta kiring.
"""
import logging

from aiogram import Bot

from .config import HUMO_BOT, ROOT, TG_API_HASH, TG_API_ID

SESSION = str(ROOT / "data" / "humo")
log = logging.getLogger("humo")


def configured() -> bool:
    return bool(TG_API_ID and TG_API_HASH)


async def run(bot: Bot):
    if not configured():
        return
    try:
        from telethon import TelegramClient, events
    except ImportError:
        log.warning("telethon o'rnatilmagan — HUMO kuzatuvi o'chiq")
        return
    from .income import handle_income

    client = TelegramClient(SESSION, TG_API_ID, TG_API_HASH)
    await client.connect()
    if not await client.is_user_authorized():
        log.warning("HUMO kuzatuvi: akkauntga kirilmagan. humo_login.bat ni ishga tushiring.")
        await client.disconnect()
        return

    @client.on(events.NewMessage(chats=HUMO_BOT, incoming=True))
    async def on_msg(ev):
        text = ev.raw_text or ""
        try:
            res = await handle_income(bot, text, "auto")
            log.info("HUMO xabari: %s", res)
        except Exception as ex:
            log.exception("HUMO xabarini qayta ishlashda xato: %s", ex)

    me = await client.get_me()
    log.info("HUMO kuzatuvi yoqildi (akkaunt id=%s, chat=@%s)", me.id, HUMO_BOT)
    await client.run_until_disconnected()
