"""Kartaga tushgan pulni aniqlash.

Har bir karta to'lovi uchun takrorlanmas (unikal) summa beriladi (masalan 49 873 so'm).
@HUMOcardbot dan kelgan xabar (avtomatik — humo_watch orqali, yoki admin forward qilganda)
o'qiladi, summasi kutilayotgan to'lovga solishtiriladi va mos kelsa buyurtma/balans avtomatik tasdiqlanadi.
"""
import hashlib
import random
import re
import time

from aiogram import Bot
from aiogram.utils.keyboard import InlineKeyboardBuilder

from . import db
from .config import CARD_NUMBER, CARD_OWNER
from .services import DEFAULT_BONUS_TIERS, fmt_sum

PENDING_TTL = 48 * 3600

IN_WORDS = ("попол", "popolnen", "zachislen", "postuplen", "зачисл", "поступ", "получен", "to'ldir", "toldir", "to‘ldir", "to`ldir", "kirim", "tushdi",
            "tushum", "qabul qilin", "credit", "received", "income", "p2p", "➕", "🟢", "📥")
OUT_WORDS = ("списан", "покупк", "оплата", "снят", "отправлен", "yechil", "xarid", "sotib", "debit", "➖", "🔴",
             "📤", "выдача", "o'tkazildi")
BAL_WORDS = ("баланс", "balans", "остаток", "qoldiq", "доступно", "mavjud", "balance")

AMT = re.compile(r"(\d{1,3}(?:[   .,]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(?:UZS|сум|сўм|so['‘’`]?m|sum)\b", re.I)
PLUS = re.compile(r"\+\s?(\d{1,3}(?:[   .,]\d{3})+|\d+)(?:[.,](\d{1,2}))?")
TIME = re.compile(r"\b(\d{1,2}:\d{2})(?::\d{2})?\b")
DATE = re.compile(r"\b(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})\b")
CARD = re.compile(r"(?:\*+|•+|x{2,})\s?(\d{4})", re.I)


def _num(whole: str) -> int:
    return int(re.sub(r"\D", "", whole))


def parse_income(text: str) -> dict | None:
    """HUMO/bank xabaridan kirim summasini, vaqtini va kartani ajratadi. Kirim bo'lmasa None."""
    if not text:
        return None
    low = text.lower()
    has_in = any(w in low for w in IN_WORDS) or bool(PLUS.search(text))
    has_out = any(w in low for w in OUT_WORDS)
    if not has_in or (has_out and not any(w in low for w in ("попол", "зачисл", "to'ldir", "kirim", "➕"))):
        return None
    amount = None
    for line in text.splitlines():
        ll = line.lower()
        cut = min([ll.index(w) for w in BAL_WORDS if w in ll] or [len(line)])
        line = line[:cut]  # "Balans: ..." qismidan keyingisini hisobga olmaymiz
        m = PLUS.search(line) or AMT.search(line)
        if m:
            amount = _num(m.group(1))
            break
    if not amount or amount < 100:
        return None
    t = TIME.search(text)
    d = DATE.search(text)
    c = CARD.search(text)
    return {"amount": amount, "when": " ".join(x.group(1) for x in (t, d) if x) or time.strftime("%H:%M %d.%m.%Y"),
            "card": c.group(1) if c else ""}


# ------------------------------------------------------------------ unikal summa
async def _taken() -> set[int]:
    rows = await db.q("SELECT amount FROM payments WHERE status='pending' AND created>?",
                      int(time.time()) - PENDING_TTL, all=True)
    return {r["amount"] for r in rows}


async def new_payment(user_id: int, base: int, kind: str, order_id: int | None = None) -> dict:
    """kind='order': summa biroz kamaytiriladi (mijozga 1–999 so'm sovg'a).
    kind='topup': summa biroz oshiriladi, balansga to'langan summa to'liq tushadi."""
    if order_id and kind == "order":
        old = await db.q("SELECT * FROM payments WHERE order_id=? AND kind='order' AND status='pending'", order_id, one=True)
        if old:
            return old
    taken = await _taken()
    for _ in range(500):
        k = random.randint(1, 999)
        amount = base - k if kind == "order" else base + k
        if amount not in taken and amount > 0:
            break
    pid = await db.q("INSERT INTO payments(user_id,order_id,kind,amount,created) VALUES(?,?,?,?,?)",
                     user_id, order_id, kind, amount, int(time.time()))
    return await db.q("SELECT * FROM payments WHERE id=?", pid, one=True)


# ------------------------------------------------------------------ bonus
def bonus_tiers() -> list[list[int]]:
    return sorted(db.cfg("bonus_tiers", DEFAULT_BONUS_TIERS), key=lambda x: -x[0])


def aksiya() -> dict | None:
    """Vaqtinchalik aksiya: {"pct": 30, "min": 20000, "until": unix}."""
    a = db.cfg("aksiya", None)
    return a if a and a.get("until", 0) > time.time() and a.get("pct") else None


def topup_bonus(amount: int) -> int:
    pct = next((p for m, p in bonus_tiers() if amount >= m), 0)
    a = aksiya()
    if a and amount >= a.get("min", 0):
        pct += a["pct"]
    return amount * pct // 100


def tiers_text(lang: str) -> tuple[str, str]:
    from .texts import t
    tiers = "\n".join(t("tier_line", lang, m=fmt_sum(m), p=p) for m, p in sorted(bonus_tiers()))
    a = aksiya()
    ak = ""
    if a:
        ak = "\n" + t("aksiya_line", lang, m=fmt_sum(a.get("min", 0)), p=a["pct"],
                      h=time.strftime("%d.%m %H:%M", time.localtime(a["until"])))
    return tiers, ak


async def credit_topup(bot: Bot, user_id: int, amount: int, order_id: int | None = None) -> int:
    """Balansga summa + bonus kiritadi; buyurtma kutayotgan bo'lsa — o'sha zahoti balansdan to'laydi."""
    from .common import to_pay
    from .handlers.payment import process_paid
    from .texts import t

    bonus = topup_bonus(amount)
    await db.add_balance(user_id, amount + bonus)
    u = await db.get_user(user_id)
    lang = (u or {}).get("lang") or "uz"
    shown = fmt_sum(amount) + (f" + 🎁 {fmt_sum(bonus)} {t('bonus_word', lang)}" if bonus else "")
    try:
        await bot.send_message(user_id, t("topup_done", lang, amount=shown, b=fmt_sum(u["balance"])))
    except Exception:
        pass
    if order_id:
        o = await db.get_order(order_id)
        if o and o["user_id"] == user_id and o["status"] == "await_pay" and u["balance"] >= to_pay(o):
            await db.add_balance(user_id, -to_pay(o))
            await db.update_order(order_id, pay_method="balance")
            u = await db.get_user(user_id)
            try:
                await bot.send_message(user_id, t("paid_from_balance", lang, p=fmt_sum(to_pay(o)), b=fmt_sum(u["balance"])))
            except Exception:
                pass
            await process_paid(bot, order_id)
    return bonus


def card_info() -> tuple[str, str]:
    return db.cfg("card", CARD_NUMBER), db.cfg("card_owner", CARD_OWNER)


# ------------------------------------------------------------------ tushumni qayta ishlash
async def handle_income(bot: Bot, text: str, source: str) -> str:
    """Natija: 'matched' | 'unmatched' | 'duplicate' | 'not_income'."""
    from .common import notify_admins

    p = parse_income(text)
    if not p:
        return "not_income"
    h = hashlib.sha1(re.sub(r"\s+", " ", text.strip()).encode()).hexdigest()
    if await db.q("SELECT id FROM incomes WHERE hash=?", h, one=True):
        return "duplicate"
    iid = await db.q("INSERT INTO incomes(hash,amount,when_text,card,raw,source,created) VALUES(?,?,?,?,?,?,?)",
                     h, p["amount"], p["when"], p["card"], text[:2000], source, int(time.time()))
    pay = await db.q("SELECT * FROM payments WHERE status='pending' AND amount=? AND created>? ORDER BY id DESC",
                     p["amount"], int(time.time()) - PENDING_TTL, one=True)
    src = "🤖 avtomatik" if source == "auto" else "📨 forward"
    if not pay:
        kb = InlineKeyboardBuilder()
        kb.button(text="👤 Mijozga kiritish", callback_data=f"inc:credit:{iid}")
        await notify_admins(bot, f"⚠️ <b>Kimdan ekani noma'lum tushum</b> ({src})\n"
                                 f"💰 +{fmt_sum(p['amount'])}\n🕓 {p['when']}" +
                                 (f"\n💳 *{p['card']}" if p["card"] else "") +
                                 "\n\nKutilayotgan to'lovlarda bunday summa yo'q.", kb.as_markup())
        return "unmatched"
    await confirm_payment(bot, pay, iid, f"{src}, {p['when']}")
    return "matched"


async def confirm_payment(bot: Bot, pay: dict, income_id: int | None, note: str):
    from .common import notify_admins
    from .handlers.payment import process_paid
    from .texts import t

    await db.q("UPDATE payments SET status='paid', income_id=?, paid_at=? WHERE id=?",
               income_id, int(time.time()), pay["id"])
    if income_id:
        await db.q("UPDATE incomes SET payment_id=?, credited_user=? WHERE id=?", pay["id"], pay["user_id"], income_id)
    u = await db.get_user(pay["user_id"])
    who = f"{(u or {}).get('name') or ''} (<code>{pay['user_id']}</code>)"
    if pay["kind"] == "order":
        await notify_admins(bot, f"✅ <b>Pul tushdi</b> +{fmt_sum(pay['amount'])} ({note})\n"
                                 f"📦 Buyurtma #{pay['order_id']} · 👤 {who}")
        await process_paid(bot, pay["order_id"])
    else:
        bonus = await credit_topup(bot, pay["user_id"], pay["amount"], pay["order_id"])
        await notify_admins(bot, f"✅ <b>Balans to'ldirildi</b> +{fmt_sum(pay['amount'])}" +
                            (f" (+{fmt_sum(bonus)} bonus)" if bonus else "") + f" ({note})\n👤 {who}" +
                            (f"\n📦 Buyurtma #{pay['order_id']} uchun" if pay["order_id"] else ""))
