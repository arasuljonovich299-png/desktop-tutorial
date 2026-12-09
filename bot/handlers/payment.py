import asyncio

from aiogram import Bot, F, Router
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import (BufferedInputFile, CallbackQuery, LabeledPrice, Message, PreCheckoutQuery)
from aiogram.utils.keyboard import InlineKeyboardBuilder

from .. import db
from ..ai_gen import generate_file
from ..convert import pdf_name, to_pdf
from ..common import (admin_order_card, cancel_kb, e, main_kb, notify_admins, service_name, set_status, to_pay)
from ..income import card_info, new_payment
from ..config import CLICK_TOKEN, PAYME_TOKEN, REF_PERCENT
from ..services import fmt_sum
from ..texts import all_langs, t

router = Router()


class Receipt(StatesGroup):
    wait = State()


async def _own_unpaid(c: CallbackQuery):
    oid = int(c.data.split(":")[2])
    o = await db.get_order(oid)
    if not o or o["user_id"] != c.from_user.id or o["status"] != "await_pay":
        await c.answer("—", show_alert=False)
        return None
    return o


@router.callback_query(F.data.startswith("pay:click:") | F.data.startswith("pay:payme:"))
async def pay_invoice(c: CallbackQuery, bot: Bot, lang):
    o = await _own_unpaid(c)
    if not o:
        return
    method = c.data.split(":")[1]
    token = CLICK_TOKEN if method == "click" else PAYME_TOKEN
    amount = to_pay(o)
    await db.update_order(o["id"], pay_method=method)
    await bot.send_invoice(
        chat_id=c.from_user.id,
        title=f"#{o['id']} {service_name(o['service'], lang)}"[:32],
        description=(o["topic"] or "")[:255],
        payload=f"order:{o['id']}",
        provider_token=token,
        currency="UZS",
        prices=[LabeledPrice(label=service_name(o["service"], lang)[:32], amount=amount * 100)],
    )
    await c.answer()


@router.pre_checkout_query()
async def pre_checkout(q: PreCheckoutQuery):
    try:
        oid = int(q.invoice_payload.split(":")[1])
        o = await db.get_order(oid)
        ok = o and o["status"] == "await_pay" and to_pay(o) * 100 == q.total_amount
    except Exception:
        ok = False
    await q.answer(ok=bool(ok), error_message=None if ok else "Buyurtma topilmadi yoki narx o'zgargan")


@router.message(F.successful_payment)
async def paid_ok(m: Message, bot: Bot):
    oid = int(m.successful_payment.invoice_payload.split(":")[1])
    await process_paid(bot, oid)


@router.callback_query(F.data.startswith("pay:bal:"))
async def pay_balance(c: CallbackQuery, bot: Bot, user):
    o = await _own_unpaid(c)
    if not o:
        return
    amount = to_pay(o)
    if user["balance"] < amount:
        return await c.answer("—")
    await db.add_balance(c.from_user.id, -amount)
    await db.update_order(o["id"], pay_method="balance")
    await c.message.edit_reply_markup(reply_markup=None)
    await c.answer()
    await process_paid(bot, o["id"])


@router.callback_query(F.data.startswith("pay:card:"))
async def pay_card(c: CallbackQuery, state: FSMContext, lang):
    o = await _own_unpaid(c)
    if not o:
        return
    card, owner = card_info()
    pay = await new_payment(c.from_user.id, to_pay(o), "order", o["id"])
    diff = to_pay(o) - pay["amount"]  # unikal summa uchun kichik chegirma
    if diff > 0:
        await db.update_order(o["id"], discount=o["discount"] + diff)
    await state.set_state(Receipt.wait)
    await state.update_data(oid=o["id"], pid=pay["id"])
    await db.update_order(o["id"], pay_method="card")
    await c.message.answer(t("card_info", lang, amount=f"{pay['amount']:,}".replace(",", " "), card=card, owner=e(owner)))
    await c.answer()


# ---------------- balansni to'ldirish ----------------
class TopUp(StatesGroup):
    amount = State()


async def _topup_card(msg: Message, state: FSMContext, lang, uid: int, base: int, oid: int):
    pay = await new_payment(uid, base, "topup", oid or None)
    card, owner = card_info()
    await state.set_state(Receipt.wait)
    await state.update_data(oid=None, pid=pay["id"])
    await msg.answer(t("card_info", lang, amount=f"{pay['amount']:,}".replace(",", " "), card=card, owner=e(owner)),
                     reply_markup=main_kb(lang))


@router.callback_query(F.data == "topup")
async def topup_start(c: CallbackQuery, state: FSMContext, lang):
    await state.set_state(TopUp.amount)
    await state.update_data(oid=0)
    await c.message.answer(t("ask_topup", lang), reply_markup=cancel_kb(lang))
    await c.answer()


@router.callback_query(F.data.startswith("tu:"))
async def topup_pick(c: CallbackQuery, state: FSMContext, lang):
    """tu:<summa|x>:<buyurtma_id yoki 0>"""
    _, amount, oid = c.data.split(":")
    if not card_info()[0]:
        return await c.answer("—")
    await c.answer()
    if amount == "x":
        await state.set_state(TopUp.amount)
        await state.update_data(oid=int(oid))
        return await c.message.answer(t("ask_topup", lang), reply_markup=cancel_kb(lang))
    await _topup_card(c.message, state, lang, c.from_user.id, int(amount), int(oid))


@router.message(TopUp.amount, F.text.regexp(r"^[\d\s]+$"))
async def topup_amount(m: Message, state: FSMContext, lang):
    base = int(m.text.replace(" ", ""))
    if not 5000 <= base <= 50_000_000:
        return await m.answer(t("bad_topup", lang))
    oid = (await state.get_data()).get("oid") or 0
    await _topup_card(m, state, lang, m.from_user.id, base, oid)


@router.message(TopUp.amount, ~F.text.in_(all_langs("cancel")))
async def topup_bad(m: Message, lang):
    await m.answer(t("bad_topup", lang))


@router.message(Receipt.wait, F.photo | F.document)
async def got_receipt(m: Message, state: FSMContext, bot: Bot, lang):
    d = await state.get_data()
    await state.clear()
    oid, pid = d.get("oid"), d.get("pid")
    if not oid:  # balans to'ldirish cheki
        pay = await db.q("SELECT * FROM payments WHERE id=? AND status='pending'", pid, one=True)
        if not pay:
            return
        await m.answer(t("receipt_sent", lang), reply_markup=main_kb(lang))
        kb = InlineKeyboardBuilder()
        kb.button(text="✅ Tasdiqlash", callback_data=f"payok:{pid}")
        kb.button(text="❌ Rad etish", callback_data=f"payno:{pid}")
        cap = (f"🧾 <b>CHEK — balans to'ldirish</b> {fmt_sum(pay['amount'])}\n"
               f"👤 {e(m.from_user.full_name)} (<code>{m.from_user.id}</code>)")
        if m.photo:
            await notify_admins(bot, cap, kb.as_markup(), photo=m.photo[-1].file_id)
        else:
            await notify_admins(bot, cap, kb.as_markup(), document=m.document.file_id)
        return
    o = await db.get_order(oid)
    if not o or o["status"] != "await_pay":
        return
    await db.update_order(oid, status="checking")
    await m.answer(t("receipt_sent", lang), reply_markup=main_kb(lang))
    cap = f"🧾 <b>CHEK</b> #{oid} — {fmt_sum(to_pay(o))}\n👤 {e(m.from_user.full_name)} (<code>{m.from_user.id}</code>)"
    from ..common import admin_order_kb
    o = await db.get_order(oid)
    if m.photo:
        await notify_admins(bot, cap, admin_order_kb(o), photo=m.photo[-1].file_id)
    else:
        await notify_admins(bot, cap, admin_order_kb(o), document=m.document.file_id)


@router.message(Receipt.wait, ~F.text.in_(all_langs("cancel")))
async def need_receipt(m: Message, lang):
    await m.answer("📸")


# ------------------------------------------------------------------
async def process_paid(bot: Bot, oid: int):
    o = await db.get_order(oid)
    if o["status"] not in ("await_pay", "checking"):
        return
    await db.update_order(oid, status="paid")
    await db.q("UPDATE payments SET status='closed' WHERE order_id=? AND status='pending'", oid)
    u = await db.get_user(o["user_id"])
    lang = u.get("lang") or "uz"
    await bot.send_message(o["user_id"], t("paid", lang, id=oid))
    # referal bonusi
    ref_pct = int(db.cfg("ref_percent", REF_PERCENT))
    if u.get("ref_by") and ref_pct:
        bonus = to_pay(o) * ref_pct // 100
        if bonus:
            await db.add_balance(u["ref_by"], bonus)
            try:
                ru = await db.get_user(u["ref_by"])
                await bot.send_message(u["ref_by"], "🎁 +" + fmt_sum(bonus) + " → " +
                                       t("balance_text", (ru or {}).get("lang") or "uz", b=fmt_sum(ru["balance"])))
            except Exception:
                pass
    if o["mode"] == "ai":
        await db.update_order(oid, status="work")
        await bot.send_message(o["user_id"], t("ai_working", lang))
        await notify_admins(bot, f"💚 #{oid} to'landi ({fmt_sum(to_pay(o))}) — ⚡ AI tayyorlayapti")
        asyncio.create_task(run_ai(bot, oid))
    else:
        await admin_order_card(bot, oid, f"💚 <b>TO'LANDI</b> — {fmt_sum(to_pay(o))}")


def rate_kb(oid: int):
    kb = InlineKeyboardBuilder()
    for i in range(1, 6):
        kb.button(text="⭐" * i, callback_data=f"rate:{oid}:{i}")
    kb.adjust(5)
    return kb.as_markup()


async def deliver(bot: Bot, oid: int, filename: str, data: bytes):
    o = await db.get_order(oid)
    u = await db.get_user(o["user_id"])
    lang = (u or {}).get("lang") or "uz"
    cap = f"#{oid} — {e(o['topic'][:200])}"
    if filename.lower().endswith((".docx", ".pptx", ".doc", ".ppt", ".xlsx")):
        try:  # har bir ish PDF da ham — hamma qurilmada bir xil ochiladi
            pdf = await to_pdf(data, filename)
            await bot.send_document(o["user_id"], BufferedInputFile(pdf, pdf_name(filename)), caption=cap + " · PDF")
            cap += " · Word/PowerPoint"
        except Exception as ex:
            print("PDF xato:", repr(ex))
    await bot.send_document(o["user_id"], BufferedInputFile(data, filename), caption=cap)
    await db.update_order(oid, status="done")
    await bot.send_message(o["user_id"], t("done", lang, id=oid), reply_markup=rate_kb(oid))


async def run_ai(bot: Bot, oid: int):
    o = await db.get_order(oid)
    try:
        filename, data = await generate_file(o)
        await deliver(bot, oid, filename, data)
        await notify_admins(bot, f"✅ #{oid} AI tomonidan tayyorlandi va yuborildi", document=BufferedInputFile(data, filename))
    except Exception as ex:
        print("AI xato:", repr(ex))
        await db.update_order(oid, mode="pro")
        u = await db.get_user(o["user_id"])
        try:
            await bot.send_message(o["user_id"], t("ai_failed", (u or {}).get("lang") or "uz"))
        except Exception:
            pass
        await admin_order_card(bot, oid, f"⚠️ <b>AI XATO</b> ({e(str(ex)[:200])}) — qo'lda bajaring")
