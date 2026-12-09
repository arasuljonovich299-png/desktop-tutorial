"""Bir martalik kirish: telefon raqam va Telegram yuborgan kodni O'ZINGIZ kiritasiz.
Sessiya data/humo.session fayliga saqlanadi (uni hech kimga bermang)."""
import asyncio

from telethon import TelegramClient

from .config import HUMO_BOT, TG_API_HASH, TG_API_ID
from .humo_watch import SESSION


async def main():
    if not (TG_API_ID and TG_API_HASH):
        print(".env ga TG_API_ID va TG_API_HASH yozing (my.telegram.org -> API development tools).")
        return
    client = TelegramClient(SESSION, TG_API_ID, TG_API_HASH)
    await client.start()  # telefon, kod va (bo'lsa) 2FA parolni so'raydi
    me = await client.get_me()
    print(f"\nKirildi: {me.first_name} (id={me.id})")
    try:
        msgs = await client.get_messages(HUMO_BOT, limit=3)
        print(f"@{HUMO_BOT} dan oxirgi {len(msgs)} ta xabar topildi — kuzatuv ishlaydi.")
    except Exception as ex:
        print(f"Diqqat: @{HUMO_BOT} chati topilmadi ({ex}). Shu akkauntda HUMO bot ulanganmi?")
    await client.disconnect()
    print("Tayyor. Endi botni qayta ishga tushiring (start_bot.bat).")


if __name__ == "__main__":
    asyncio.run(main())
