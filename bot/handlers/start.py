from aiogram import Bot, F, Router
from aiogram.filters import CommandObject, CommandStart, Command
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import CallbackQuery, Message
from aiogram.utils.keyboard import InlineKeyboardBuilder

from .. import db
from ..common import (ADMIN_IDS, cancel_kb, e, main_kb, pay_kb, pay_text, service_name, to_pay, topup_kb)
from ..income import tiers_text
from ..config import CARD_NUMBER, REF_PERCENT, REVIEWS_CHANNEL_ID
from ..services import SERVICES, UNITS, fmt_sum
from ..texts import LANGS, STATUS, all_langs, t

router = Router()


class Support(StatesGroup):
    chat = State()


class Review(StatesGroup):
    text = State()


def lang_kb():
    kb = InlineKeyboardBuilder()
    for code, name in LANGS.items():
        kb.button(text=name, callback_data=f"lang:{code}")
    kb.adjust(3)
    return kb.as_markup()


@router.message(CommandStart())
async def start(m: Message, command: CommandObject, state: FSMContext, user, lang):
    await state.clear()
    ref = None
    arg = command.args or ""
    if arg.startswith("ref") and arg[3:].isdigit() and int(arg[3:]) != m.from_user.id:
        ref = int(arg[3:])
    is_new = user is None
    await db.add_user(m.from_user.id, m.from_user.full_name, m.from_user.username, ref if is_new else None)
    if is_new or not user.get("lang"):
        await m.answer(t("choose_lang", lang), reply_markup=lang_kb())
        return
    await m.answer(t("welcome", lang, name=e(m.from_user.first_name)), reply_markup=main_kb(lang))
    if arg == "buy":  # kanal postidagi «To'lov qilish» tugmasi: t.me/bot?start=buy
        await balance(m, await db.get_user(m.from_user.id), lang)


@router.message(Command("claim"))
async def claim_admin(m: Message, command: CommandObject):
    """ADMIN_IDS bo'sh bo'lsa: konsolda chiqqan kod bilan egasi o'zini admin qiladi."""
    from ..config import CLAIM_CODE, save_admin
    if ADMIN_IDS or not CLAIM_CODE or (command.args or "").strip() != CLAIM_CODE:
        return
    save_admin(m.from_user.id)
    await m.answer(f"✅ Siz admin bo'ldingiz (ID: <code>{m.from_user.id}</code>). Pastdagi «🛠 Admin panel» tugmasini bosing.",
                   reply_markup=main_kb((await db.get_user(m.from_user.id) or {}).get("lang") or "uz"))


@router.message(Command("id"))
async def my_id(m: Message):
    await m.answer(f"🆔 <code>{m.from_user.id}</code>\n💬 chat: <code>{m.chat.id}</code>")


@router.callback_query(F.data.startswith("lang:"))
async def set_lang(c: CallbackQuery):
    lang = c.data.split(":")[1]
    await db.set_lang(c.from_user.id, lang)
    await c.message.delete()
    await c.message.answer(t("welcome", lang, name=e(c.from_user.first_name)), reply_markup=main_kb(lang))


@router.callback_query(F.data == "chk_sub")
async def check_sub(c: CallbackQuery, bot: Bot, lang):
    from ..common import is_member
    if await is_member(bot, db.cfg("channel", ""), c.from_user.id):
        await c.message.delete()
        await c.message.answer(t("welcome", lang, name=e(c.from_user.first_name)), reply_markup=main_kb(lang))
        await c.answer("✅")
    else:
        await c.answer(t("sub_no", lang), show_alert=True)


@router.message(F.text.in_(all_langs("m_lang")))
async def change_lang(m: Message, lang):
    await m.answer(t("choose_lang", lang), reply_markup=lang_kb())


@router.message(F.text.in_(all_langs("m_prices")))
@router.message(Command("prices"))
async def prices(m: Message, lang):
    custom = await db.get_setting("prices", {})
    lines = [t("prices_title", lang)]
    for code, s in SERVICES.items():
        if s["cat"] == "soft":
            continue
        p = custom.get(code, s["price"])
        lines.append(f"{service_name(code, lang)} — <b>{fmt_sum(p)}</b> / 1 {UNITS[s['unit']][lang]}")
    lines.append(t("prices_foot", lang))
    await m.answer("\n".join(lines))


@router.message(F.text.in_(all_langs("m_ref")))
async def referral(m: Message, bot: Bot, lang):
    me = await bot.get_me()
    n = (await db.q("SELECT COUNT(*) c FROM users WHERE ref_by=?", m.from_user.id, one=True))["c"]
    link = f"https://t.me/{me.username}?start=ref{m.from_user.id}"
    await m.answer(t("ref_text", lang, p=db.cfg("ref_percent", REF_PERCENT), link=link, n=n), disable_web_page_preview=True)


@router.message(F.text.in_(all_langs("m_balance")))
@router.message(Command("balance"))
async def balance(m: Message, user, lang):
    b = fmt_sum((user or {}).get("balance", 0))
    if not db.cfg("card", CARD_NUMBER):
        return await m.answer(t("balance_text", lang, b=b))
    tiers, ak = tiers_text(lang)
    await m.answer(t("topup_menu", lang, b=b, tiers=tiers, aksiya=ak), reply_markup=topup_kb(lang))


@router.message(F.text.in_(all_langs("m_faq")))
@router.message(Command("help"))
async def faq(m: Message, lang):
    await m.answer(t("faq", lang))


@router.message(F.text.in_(all_langs("m_reviews")))
async def reviews(m: Message, lang):
    rows = await db.q("SELECT o.rating, o.review, o.service, u.name FROM orders o LEFT JOIN users u ON u.id=o.user_id "
                      "WHERE o.rating IS NOT NULL ORDER BY o.updated DESC LIMIT 10", all=True)
    if not rows:
        return await m.answer(t("no_reviews", lang))
    st = await db.q("SELECT AVG(rating) a, COUNT(*) n FROM orders WHERE rating IS NOT NULL", one=True)
    out = [t("reviews_title", lang, avg=f"{st['a']:.1f}", n=st["n"])]
    for r in rows:
        name = (r["name"] or "").split(" ")[0]
        out.append(f"{'⭐' * r['rating']} — <i>{e(name)}</i>, {service_name(r['service'], lang)}")
        if r["review"]:
            out.append(f"«{e(r['review'][:300])}»")
        out.append("")
    await m.answer("\n".join(out))


@router.message(F.text.in_(all_langs("m_my")))
@router.message(Command("orders"))
async def my_orders(m: Message, lang):
    rows = await db.q("SELECT * FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 10", m.from_user.id, all=True)
    if not rows:
        return await m.answer(t("no_orders", lang))
    kb = InlineKeyboardBuilder()
    lines = [t("my_orders", lang), ""]
    for o in rows:
        price = fmt_sum(to_pay(o)) if o["price"] else "—"
        lines.append(f"<b>#{o['id']}</b> {service_name(o['service'], lang)} — {e((o['topic'] or '')[:40])}\n"
                     f"     {STATUS[o['status']][lang]} · {price}")
        if o["status"] == "await_pay":
            kb.button(text=f"{t('pay_now', lang)} #{o['id']}", callback_data=f"topay:{o['id']}")
    kb.adjust(2)
    await m.answer("\n".join(lines), reply_markup=kb.as_markup())


@router.callback_query(F.data.startswith("topay:"))
async def to_payment(c: CallbackQuery, user, lang):
    o = await db.get_order(int(c.data.split(":")[1]))
    if not o or o["user_id"] != c.from_user.id or o["status"] != "await_pay":
        return await c.answer("—")
    await c.message.answer(pay_text(o, lang, user["balance"]), reply_markup=pay_kb(o, lang, user["balance"]))
    await c.answer()


# ---------------- Operator bilan chat ----------------
@router.message(F.text.in_(all_langs("m_support")))
@router.message(Command("support"))
async def support_start(m: Message, state: FSMContext, lang):
    await state.set_state(Support.chat)
    await m.answer(t("support_on", lang), reply_markup=cancel_kb(lang))


@router.message(Support.chat, F.text.in_(all_langs("cancel")))
async def support_stop(m: Message, state: FSMContext, lang):
    await state.clear()
    await m.answer(t("main_menu", lang), reply_markup=main_kb(lang))


@router.message(Support.chat)
async def support_msg(m: Message, bot: Bot, lang):
    head = f"💬 <b>Murojaat</b> — {e(m.from_user.full_name)} " + \
           (f"@{m.from_user.username} " if m.from_user.username else "") + f"(<code>{m.from_user.id}</code>)\n" \
           "↩️ Javob berish uchun shu xabarga <b>reply</b> qiling."
    for admin in ADMIN_IDS:
        try:
            h = await bot.send_message(admin, head)
            cp = await m.copy_to(admin, reply_to_message_id=h.message_id)
            await db.q("INSERT OR REPLACE INTO support(admin_msg,user_id) VALUES(?,?)", h.message_id, m.from_user.id)
            await db.q("INSERT OR REPLACE INTO support(admin_msg,user_id) VALUES(?,?)", cp.message_id, m.from_user.id)
        except Exception as ex:
            print("support:", ex)
    await m.answer(t("support_sent", lang))


# ---------------- Baholash ----------------
@router.callback_query(F.data.startswith("rate:"))
async def rate(c: CallbackQuery, state: FSMContext, lang):
    _, oid, stars = c.data.split(":")
    o = await db.get_order(int(oid))
    if not o or o["user_id"] != c.from_user.id:
        return await c.answer()
    await db.update_order(o["id"], rating=int(stars))
    await c.message.edit_reply_markup(reply_markup=None)
    await state.set_state(Review.text)
    await state.update_data(oid=o["id"])
    kb = InlineKeyboardBuilder()
    kb.button(text=t("skip", lang), callback_data="rskip")
    await c.message.answer(t("ask_review", lang), reply_markup=kb.as_markup())
    await c.answer("⭐" * int(stars))


@router.callback_query(Review.text, F.data == "rskip")
async def review_skip(c: CallbackQuery, state: FSMContext, bot: Bot, lang):
    await _finish_review(c.message, state, bot, lang, None, c.from_user)
    await c.answer()


@router.message(Review.text, F.text)
async def review_text(m: Message, state: FSMContext, bot: Bot, lang):
    await _finish_review(m, state, bot, lang, m.text[:1000], m.from_user)


async def _finish_review(m: Message, state, bot: Bot, lang, text, who):
    oid = (await state.get_data()).get("oid")
    await state.clear()
    if text:
        await db.update_order(oid, review=text)
    o = await db.get_order(oid)
    await m.answer(t("thanks_review", lang), reply_markup=main_kb(lang))
    msg = f"{'⭐' * (o['rating'] or 0)} #{oid} {service_name(o['service'], 'uz')}\n👤 {e(who.full_name)}"
    if text:
        msg += f"\n«{e(text)}»"
    for admin in ADMIN_IDS:
        try:
            await bot.send_message(admin, "📝 Yangi fikr:\n" + msg)
        except Exception:
            pass
    if REVIEWS_CHANNEL_ID and (o["rating"] or 0) >= 4:
        try:
            await bot.send_message(REVIEWS_CHANNEL_ID, msg)
        except Exception:
            pass
