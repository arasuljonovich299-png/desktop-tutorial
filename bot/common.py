import contextvars
import html
import time
from typing import Any, Awaitable, Callable

from aiogram import BaseMiddleware, Bot
from aiogram.types import (CallbackQuery, InlineKeyboardMarkup, KeyboardButton, Message, ReplyKeyboardMarkup,
                           TelegramObject)
from aiogram.utils.keyboard import InlineKeyboardBuilder

from . import db
from .config import (ADMIN_IDS, CARD_NUMBER, CLICK_TOKEN, OPENAI_API_KEY, ORDERS_CHAT_ID, PAYME_TOKEN)
from .services import DEADLINES, SERVICES, UNITS, WORK_LANGS, fmt_sum
from .texts import STATUS, t

e = html.escape
CURRENT_UID: contextvars.ContextVar[int] = contextvars.ContextVar("uid", default=0)
ADMIN_BTN = "🛠 Admin panel"


class UserMiddleware(BaseMiddleware):
    """Foydalanuvchini yuklaydi, tilini beradi, bloklanganlarni va floodni to'xtatadi."""

    def __init__(self):
        self.last: dict[int, float] = {}
        self.sub_ok: dict[int, float] = {}

    async def __call__(self, handler: Callable[[TelegramObject, dict], Awaitable[Any]],
                       event: TelegramObject, data: dict) -> Any:
        u = data.get("event_from_user")
        if u is None:
            return await handler(event, data)
        user = await db.get_user(u.id)
        if user and user["banned"] and u.id not in ADMIN_IDS:
            return
        now = time.monotonic()
        if now - self.last.get(u.id, 0) < 0.3 and u.id not in ADMIN_IDS:
            return
        self.last[u.id] = now
        CURRENT_UID.set(u.id)
        data["user"] = user
        data["lang"] = (user or {}).get("lang") or _guess(u.language_code)
        if not await self._subscribed(event, data, u.id):
            return
        return await handler(event, data)

    async def _subscribed(self, event, data, uid: int) -> bool:
        """Majburiy obuna (sozlamalarda kanal qo'yilgan bo'lsa)."""
        ch = db.cfg("channel", "")
        if not ch or uid in ADMIN_IDS:
            return True
        if isinstance(event, Message) and (event.text or "").startswith("/start"):
            return True
        if isinstance(event, CallbackQuery) and (event.data == "chk_sub" or (event.data or "").startswith("lang:")):
            return True
        if not isinstance(event, (Message, CallbackQuery)):
            return True
        if time.monotonic() - self.sub_ok.get(uid, -1e9) < 600:
            return True
        bot: Bot = data["bot"]
        if await is_member(bot, ch, uid):
            self.sub_ok[uid] = time.monotonic()
            return True
        lang = data["lang"]
        await bot.send_message(uid, t("sub_need", lang), reply_markup=sub_kb(ch, lang))
        if isinstance(event, CallbackQuery):
            await event.answer()
        return False


async def is_member(bot: Bot, ch: str, uid: int) -> bool:
    try:
        m = await bot.get_chat_member(ch, uid)
        return m.status in ("member", "administrator", "creator", "restricted")
    except Exception:
        return True  # kanalni tekshirib bo'lmasa, mijozni to'smaymiz


def sub_kb(ch: str, lang: str):
    kb = InlineKeyboardBuilder()
    if ch.startswith("@"):
        kb.button(text=t("sub_join", lang), url=f"https://t.me/{ch[1:]}")
    kb.button(text=t("sub_check", lang), callback_data="chk_sub")
    kb.adjust(1)
    return kb.as_markup()


def _guess(code: str | None) -> str:
    return "ru" if code in ("ru", "kk", "ky", "tg") else "en" if code and code.startswith("en") else "uz"


def is_admin(uid: int) -> bool:
    return uid in ADMIN_IDS


# Menyuda to'g'ridan-to'g'ri turadigan xizmatlar (bosilsa darhol mavzu so'raladi)
QUICK = ["taqdimot", "referat", "mustaqil", "kurs", "test", "esse", "maqola", "tezis", "keys", "glossariy",
         "krossvord", "rasm"]


def quick_map() -> dict[str, str]:
    """Tugma matni (har uch tilda) -> xizmat kodi."""
    return {n: code for code in QUICK for n in SERVICES[code]["name"].values()}


def main_kb(lang: str) -> ReplyKeyboardMarkup:
    b = lambda k: KeyboardButton(text=t(k, lang))
    s = lambda code: KeyboardButton(text=service_name(code, lang))
    rows = [
        [s("taqdimot"), s("referat"), s("mustaqil")],
        [s("kurs"), s("test"), s("esse")],
        [s("maqola"), s("tezis"), s("keys")],
        [s("glossariy"), s("krossvord"), b("m_more")],
        *([[s("rasm")]] if OPENAI_API_KEY else []),
        [b("m_pdf"), b("m_zip"), b("m_balance")],
        [b("m_my"), b("m_ref"), b("m_support")],
        [b("m_faq"), b("m_reviews"), b("m_lang")],
    ]
    if is_admin(CURRENT_UID.get()):
        rows.append([KeyboardButton(text=ADMIN_BTN)])
    return ReplyKeyboardMarkup(resize_keyboard=True, is_persistent=True, keyboard=rows)


def cancel_kb(lang: str) -> ReplyKeyboardMarkup:
    return ReplyKeyboardMarkup(resize_keyboard=True, keyboard=[[KeyboardButton(text=t("cancel", lang))]])


def service_name(code: str, lang: str) -> str:
    return SERVICES[code]["name"].get(lang, SERVICES[code]["name"]["uz"])


def deadline_label(code: str | None, lang: str) -> str:
    return t(f"dl_{code}", lang) if code else "—"


def order_text(o: dict, lang: str, admin=False) -> str:
    s = SERVICES[o["service"]]
    lines = [f"{t('summary', lang)} #{o['id']}" if o.get("id") else t("summary", lang), ""]
    lines.append(f"🔹 {t('f_service', lang)}: {service_name(o['service'], lang)}")
    if s["cat"] == "soft":
        lines.append(f"🔹 {t('f_topic', lang)}: {e(o['topic'] or '')[:1500]}")
    else:
        lines.append(f"🔹 {t('f_topic', lang)}: <b>{e(o['topic'] or '')}</b>")
        lines.append(f"🔹 {t('f_subject', lang)}: {e(o['subject'] or '')}")
        lines.append(f"🔹 {t('f_volume', lang)}: {o['volume']} {UNITS[s['unit']][lang]}")
        lines.append(f"🔹 {t('f_wlang', lang)}: {WORK_LANGS.get(o['wlang'], {}).get(lang, o['wlang'])}")
        lines.append(f"🔹 {t('f_mode', lang)}: {t('mode_ai' if o['mode'] == 'ai' else 'mode_pro', lang)}")
        if o["mode"] != "ai":
            lines.append(f"🔹 {t('f_deadline', lang)}: {deadline_label(o['deadline'], lang)}")
    if o.get("requirements"):
        lines.append(f"📎 {e(o['requirements'])[:800]}")
    if o.get("files"):
        lines.append(f"🔹 {t('f_files', lang)}: {len(o['files'])}")
    if o.get("price"):
        p = fmt_sum(o["price"])
        if o.get("discount"):
            p += f" (-{fmt_sum(o['discount'])})"
        lines.append(f"\n💰 {t('f_price', lang)}: <b>{p}</b>")
    elif s["cat"] == "soft":
        lines.append(f"\n💰 {t('f_price', lang)}: {t('price_neg', lang)}")
    if o.get("status"):
        lines.append(f"📍 {t('f_status', lang)}: {STATUS[o['status']][lang]}")
    return "\n".join(lines)


def to_pay(o: dict) -> int:
    return max(0, (o["price"] or 0) - (o["discount"] or 0))


def _round_up(n: int, step: int = 1000) -> int:
    return -(-n // step) * step


def topup_kb(lang: str, need: int = 0, oid: int = 0) -> InlineKeyboardMarkup:
    """Balansni to'ldirish summalari (bonus bilan). need — yetmayotgan summa, oid — kutayotgan buyurtma."""
    from .income import topup_bonus
    kb = InlineKeyboardBuilder()
    first = max(5000, _round_up(need)) if need else 0
    amounts = sorted({a for a in (first, 10000, 20000, 50000, 100000) if a and a >= need})[:4]
    for a in amounts:
        bonus = topup_bonus(a)
        label = f"{fmt_sum(a)} → {fmt_sum(a + bonus)} 🎁" if bonus else fmt_sum(a)
        kb.button(text=label, callback_data=f"tu:{a}:{oid}")
    kb.button(text=t("topup_other", lang), callback_data=f"tu:x:{oid}")
    n = len(amounts) + 1
    if oid:
        if CLICK_TOKEN:
            kb.button(text=t("pay_click", lang), callback_data=f"pay:click:{oid}")
        if PAYME_TOKEN:
            kb.button(text=t("pay_payme", lang), callback_data=f"pay:payme:{oid}")
        kb.button(text=t("cancel", lang), callback_data=f"ucancel:{oid}")
    kb.adjust(*([1] * n), 2, 1)
    return kb.as_markup()


def pay_kb(o: dict, lang: str, balance: int) -> InlineKeyboardMarkup:
    """Balans yetsa — balansdan to'lash; yetmasa — balansni to'ldirish (bonus bilan)."""
    amount = to_pay(o)
    if not (balance >= amount > 0) and db.cfg("card", CARD_NUMBER):
        return topup_kb(lang, amount - balance, o["id"])
    kb = InlineKeyboardBuilder()
    if balance >= amount > 0:
        kb.button(text=t("pay_balance", lang, b=fmt_sum(balance)), callback_data=f"pay:bal:{o['id']}")
    if CLICK_TOKEN:
        kb.button(text=t("pay_click", lang), callback_data=f"pay:click:{o['id']}")
    if PAYME_TOKEN:
        kb.button(text=t("pay_payme", lang), callback_data=f"pay:payme:{o['id']}")
    kb.button(text=t("cancel", lang), callback_data=f"ucancel:{o['id']}")
    kb.adjust(1, 2, 1)
    return kb.as_markup()


def pay_text(o: dict, lang: str, balance: int) -> str:
    amount = to_pay(o)
    if balance >= amount or not db.cfg("card", CARD_NUMBER):
        return f"#{o['id']} — 💰 <b>{fmt_sum(amount)}</b>"
    return f"#{o['id']}\n" + t("need_more", lang, p=fmt_sum(amount), b=fmt_sum(balance), need=fmt_sum(amount - balance))


def admin_order_kb(o: dict) -> InlineKeyboardMarkup:
    kb = InlineKeyboardBuilder()
    oid = o["id"]
    st = o["status"]
    if st == "await_price":
        kb.button(text="💰 Narx qo'yish", callback_data=f"a:price:{oid}")
    if st == "checking":
        kb.button(text="✅ Chek to'g'ri", callback_data=f"a:okpay:{oid}")
        kb.button(text="❌ Chek noto'g'ri", callback_data=f"a:badpay:{oid}")
    if st in ("paid", "work"):
        kb.button(text="📤 Tayyor faylni yuborish", callback_data=f"a:send:{oid}")
        if SERVICES[o["service"]]["kind"] != "soft":
            kb.button(text="🤖 AI qoralama", callback_data=f"a:ai:{oid}")
    if st == "paid":
        kb.button(text="🛠 Ishga olish", callback_data=f"a:work:{oid}")
    kb.button(text="✉️ Mijozga yozish", callback_data=f"a:msg:{oid}")
    if st not in ("done", "cancel"):
        kb.button(text="🚫 Bekor qilish", callback_data=f"a:cancel:{oid}")
    kb.adjust(1)
    return kb.as_markup()


async def notify_admins(bot: Bot, text: str, kb=None, document=None, photo=None):
    targets = [ORDERS_CHAT_ID] if ORDERS_CHAT_ID else ADMIN_IDS
    for chat in targets:
        try:
            if photo:
                await bot.send_photo(chat, photo, caption=text[:1024], reply_markup=kb)
            elif document:
                await bot.send_document(chat, document, caption=text[:1024], reply_markup=kb)
            else:
                await bot.send_message(chat, text, reply_markup=kb)
        except Exception as ex:  # admin botni bloklagan bo'lishi mumkin
            print("notify_admins:", ex)


async def admin_order_card(bot: Bot, oid: int, header: str = ""):
    o = await db.get_order(oid)
    u = await db.get_user(o["user_id"])
    who = f"👤 {e(u['name'] or '')} " + (f"@{u['username']}" if u and u["username"] else "") + f" (<code>{o['user_id']}</code>)"
    text = (header + "\n" if header else "") + order_text(o, "uz", admin=True) + "\n" + who
    await notify_admins(bot, text, admin_order_kb(o))
    # mijozning fayllarini ham yuboramiz
    for f in o["files"]:
        try:
            for chat in ([ORDERS_CHAT_ID] if ORDERS_CHAT_ID else ADMIN_IDS):
                if f["type"] == "photo":
                    await bot.send_photo(chat, f["id"], caption=f"#{oid}")
                else:
                    await bot.send_document(chat, f["id"], caption=f"#{oid}")
        except Exception as ex:
            print("files:", ex)


async def set_status(bot: Bot, oid: int, status: str, notify=True):
    await db.update_order(oid, status=status)
    if notify:
        o = await db.get_order(oid)
        u = await db.get_user(o["user_id"])
        lang = (u or {}).get("lang") or "uz"
        try:
            await bot.send_message(o["user_id"], t("status_changed", lang, id=oid, status=STATUS[status][lang]))
        except Exception:
            pass


DEADLINE_DAYS = {k: d for k, d, _ in DEADLINES}
