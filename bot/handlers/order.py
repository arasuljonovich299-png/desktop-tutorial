from aiogram import Bot, F, Router
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import CallbackQuery, Message
from aiogram.utils.keyboard import InlineKeyboardBuilder

from .. import db
from ..common import (QUICK, admin_order_card, cancel_kb, e, main_kb, notify_admins, order_text, pay_kb, pay_text,
                      quick_map, service_name, to_pay)
from ..services import fmt_sum
from ..config import ai_enabled
from ..services import DEADLINES, SERVICES, UNITS, WORK_LANGS, calc_price
from ..texts import all_langs, t

router = Router()


class O(StatesGroup):
    cat = State()
    service = State()
    topic = State()
    subject = State()
    volume = State()
    wlang = State()
    mode = State()
    deadline = State()
    req = State()
    promo = State()
    confirm = State()


@router.message(F.text.in_(all_langs("cancel")))
async def cancel_any(m: Message, state: FSMContext, lang):
    await state.clear()
    await m.answer(t("cancelled", lang), reply_markup=main_kb(lang))


@router.message(F.text.in_(set(quick_map())))
async def quick_service(m: Message, state: FSMContext, lang):
    """Menyudagi xizmat tugmasi — darhol mavzu so'raladi."""
    code = quick_map()[m.text]
    await state.clear()
    await state.update_data(service=code, files=[], req=[])
    await state.set_state(O.topic)
    await m.answer(f"<b>{service_name(code, lang)}</b>\n\n" + t("ask_topic", lang), reply_markup=cancel_kb(lang))


@router.message(F.text.in_(all_langs("m_order") | all_langs("m_more")))
async def order_start(m: Message, state: FSMContext, lang):
    await state.clear()
    await state.set_state(O.cat)
    kb = InlineKeyboardBuilder()
    kb.button(text=t("cat_edu", lang), callback_data="cat:edu")
    kb.button(text=t("cat_soft", lang), callback_data="cat:soft")
    kb.adjust(1)
    await m.answer("🛒", reply_markup=cancel_kb(lang))
    await m.answer(t("choose_cat", lang), reply_markup=kb.as_markup())


@router.callback_query(O.cat, F.data.startswith("cat:"))
async def pick_cat(c: CallbackQuery, state: FSMContext, lang):
    cat = c.data.split(":")[1]
    await state.update_data(cat=cat)
    await state.set_state(O.service)
    kb = InlineKeyboardBuilder()
    for code, s in SERVICES.items():
        if s["cat"] == cat and code not in QUICK:
            kb.button(text=service_name(code, lang), callback_data=f"srv:{code}")
    kb.button(text=t("back", lang), callback_data="srvback")
    kb.adjust(2)
    await c.message.edit_text(t("choose_service", lang), reply_markup=kb.as_markup())
    await c.answer()


@router.callback_query(O.service, F.data == "srvback")
async def srv_back(c: CallbackQuery, state: FSMContext, lang):
    await state.set_state(O.cat)
    kb = InlineKeyboardBuilder()
    kb.button(text=t("cat_edu", lang), callback_data="cat:edu")
    kb.button(text=t("cat_soft", lang), callback_data="cat:soft")
    kb.adjust(1)
    await c.message.edit_text(t("choose_cat", lang), reply_markup=kb.as_markup())
    await c.answer()


@router.callback_query(O.service, F.data.startswith("srv:"))
async def pick_service(c: CallbackQuery, state: FSMContext, lang):
    code = c.data.split(":")[1]
    await state.update_data(service=code, files=[], req=[])
    await state.set_state(O.topic)
    soft = SERVICES[code]["cat"] == "soft"
    await c.message.edit_text(f"<b>{service_name(code, lang)}</b>\n\n" + t("ask_soft_desc" if soft else "ask_topic", lang))
    await c.answer()


@router.message(O.topic, F.text)
async def got_topic(m: Message, state: FSMContext, lang):
    d = await state.update_data(topic=m.text.strip()[:2000])
    if SERVICES[d["service"]]["kind"] == "image":  # rasm: fan va til kerak emas
        await state.update_data(subject="", wlang="")
        await state.set_state(O.volume)
        s = SERVICES[d["service"]]
        kb = InlineKeyboardBuilder()
        for v in (1, 2, 4):
            kb.button(text=str(v), callback_data=f"vol:{v}")
        return await m.answer(t("ask_volume", lang, unit=UNITS[s["unit"]][lang], min=s["min"], max=s["max"]),
                              reply_markup=kb.as_markup())
    if SERVICES[d["service"]]["cat"] == "soft":
        await state.update_data(subject="", volume=1, wlang="", mode="pro")
        return await ask_deadline(m, state, lang)
    await state.set_state(O.subject)
    await m.answer(t("ask_subject", lang))


@router.message(O.subject, F.text)
async def got_subject(m: Message, state: FSMContext, lang):
    d = await state.update_data(subject=m.text.strip()[:300])
    s = SERVICES[d["service"]]
    await state.set_state(O.volume)
    kb = InlineKeyboardBuilder()
    opts = sorted({s["min"], s["default"], (s["default"] + s["max"]) // 2, s["max"]})
    for v in opts:
        kb.button(text=str(v), callback_data=f"vol:{v}")
    kb.adjust(4)
    await m.answer(t("ask_volume", lang, unit=UNITS[s["unit"]][lang], min=s["min"], max=s["max"]),
                   reply_markup=kb.as_markup())


async def _set_volume(msg: Message, state: FSMContext, lang, v: int):
    s = SERVICES[(await state.get_data())["service"]]
    if not s["min"] <= v <= s["max"]:
        return await msg.answer(t("bad_volume", lang, min=s["min"], max=s["max"]))
    await state.update_data(volume=v)
    if s["kind"] == "image":
        await state.update_data(mode="ai", deadline=None)
        return await ask_req(msg, state, lang)
    await state.set_state(O.wlang)
    kb = InlineKeyboardBuilder()
    for code, names in WORK_LANGS.items():
        kb.button(text=names[lang], callback_data=f"wl:{code}")
    kb.adjust(2)
    await msg.answer(t("ask_wlang", lang), reply_markup=kb.as_markup())


@router.callback_query(O.volume, F.data.startswith("vol:"))
async def vol_btn(c: CallbackQuery, state: FSMContext, lang):
    await c.message.edit_reply_markup(reply_markup=None)
    await _set_volume(c.message, state, lang, int(c.data.split(":")[1]))
    await c.answer()


@router.message(O.volume, F.text)
async def vol_text(m: Message, state: FSMContext, lang):
    if not m.text.strip().isdigit():
        s = SERVICES[(await state.get_data())["service"]]
        return await m.answer(t("bad_volume", lang, min=s["min"], max=s["max"]))
    await _set_volume(m, state, lang, int(m.text.strip()))


@router.callback_query(O.wlang, F.data.startswith("wl:"))
async def pick_wlang(c: CallbackQuery, state: FSMContext, lang):
    d = await state.update_data(wlang=c.data.split(":")[1])
    await c.message.edit_text(t("ask_wlang", lang) + " " + WORK_LANGS[d["wlang"]][lang])
    await c.answer()
    if SERVICES[d["service"]]["ai"] and ai_enabled() and not db.cfg("ai_off", False):
        # Darhol rejim: muddat so'ralmaydi, to'lovdan keyin AI o'sha zahoti tayyorlaydi
        await state.update_data(mode="ai", deadline=None)
        return await ask_req(c.message, state, lang)
    await state.update_data(mode="pro")
    await ask_deadline(c.message, state, lang)


@router.callback_query(O.mode, F.data.startswith("mode:"))
async def pick_mode(c: CallbackQuery, state: FSMContext, lang):
    mode = c.data.split(":")[1]
    await state.update_data(mode=mode)
    await c.message.edit_text(t("mode_ai" if mode == "ai" else "mode_pro", lang))
    await c.answer()
    if mode == "ai":
        await state.update_data(deadline=None)
        return await ask_req(c.message, state, lang)
    await ask_deadline(c.message, state, lang)


async def ask_deadline(msg: Message, state: FSMContext, lang):
    await state.set_state(O.deadline)
    kb = InlineKeyboardBuilder()
    for code, _, _ in DEADLINES:
        kb.button(text=t(f"dl_{code}", lang), callback_data=f"dl:{code}")
    kb.adjust(2)
    await msg.answer(t("ask_deadline", lang), reply_markup=kb.as_markup())


@router.callback_query(O.deadline, F.data.startswith("dl:"))
async def pick_deadline(c: CallbackQuery, state: FSMContext, lang):
    code = c.data.split(":")[1]
    await state.update_data(deadline=code)
    await c.message.edit_text(t("ask_deadline", lang) + " " + t(f"dl_{code}", lang))
    await c.answer()
    await ask_req(c.message, state, lang)


def _cont_kb(lang):
    kb = InlineKeyboardBuilder()
    kb.button(text=t("continue", lang), callback_data="reqdone")
    return kb.as_markup()


async def ask_req(msg: Message, state: FSMContext, lang):
    await state.set_state(O.req)
    await msg.answer(t("ask_req", lang), reply_markup=_cont_kb(lang))


@router.message(O.req)
async def got_req(m: Message, state: FSMContext, lang):
    d = await state.get_data()
    files, req = d.get("files", []), d.get("req", [])
    if m.document:
        files.append({"type": "doc", "id": m.document.file_id, "name": m.document.file_name})
    elif m.photo:
        files.append({"type": "photo", "id": m.photo[-1].file_id})
    if m.text or m.caption:
        req.append((m.text or m.caption)[:1500])
    if not (m.document or m.photo or m.text or m.caption):
        return
    await state.update_data(files=files, req=req)
    await m.answer(t("req_saved", lang, n=len(files) + len(req)), reply_markup=_cont_kb(lang))


@router.callback_query(O.req, F.data == "reqdone")
async def req_done(c: CallbackQuery, state: FSMContext, lang):
    await c.message.edit_reply_markup(reply_markup=None)
    await c.answer()
    await show_summary(c.message, state, lang)


@router.callback_query(O.confirm, F.data == "opromo")
async def promo_ask(c: CallbackQuery, state: FSMContext, lang):
    await c.message.edit_reply_markup(reply_markup=None)
    await state.set_state(O.promo)
    kb = InlineKeyboardBuilder()
    kb.button(text=t("skip", lang), callback_data="promoskip")
    await c.message.answer(t("ask_promo", lang), reply_markup=kb.as_markup())
    await c.answer()


@router.callback_query(O.promo, F.data == "promoskip")
async def promo_skip(c: CallbackQuery, state: FSMContext, lang):
    await c.message.edit_reply_markup(reply_markup=None)
    await c.answer()
    await show_summary(c.message, state, lang)


@router.message(O.promo, F.text)
async def promo_text(m: Message, state: FSMContext, lang):
    code = m.text.strip().upper()
    p = await db.q("SELECT * FROM promos WHERE code=? AND uses_left>0", code, one=True)
    if not p:
        return await m.answer(t("promo_bad", lang))
    await state.update_data(promo=code, promo_pct=p["percent"])
    await m.answer(t("promo_ok", lang, p=p["percent"]))
    await show_summary(m, state, lang)


def _draft(d: dict, unit_prices: dict) -> dict:
    s = SERVICES[d["service"]]
    price = calc_price(d["service"], d["volume"], d.get("deadline") or "d7", d["mode"], unit_prices)
    discount = price * d.get("promo_pct", 0) // 100
    return dict(id=None, service=d["service"], topic=d["topic"], subject=d.get("subject", ""),
                volume=d["volume"], wlang=d.get("wlang", ""), mode=d["mode"], deadline=d.get("deadline"),
                requirements="\n".join(d.get("req", [])), files=d.get("files", []),
                price=price if s["cat"] != "soft" else 0, discount=discount, promo=d.get("promo"), status=None)


async def show_summary(msg: Message, state: FSMContext, lang):
    d = await state.get_data()
    o = _draft(d, await db.get_setting("prices", {}))
    await state.set_state(O.confirm)
    kb = InlineKeyboardBuilder()
    kb.button(text=t("confirm", lang), callback_data="oconfirm")
    if SERVICES[d["service"]]["cat"] != "soft" and not d.get("promo"):
        kb.button(text=t("promo_btn", lang), callback_data="opromo")
    kb.button(text=t("cancel", lang), callback_data="ocancel")
    kb.adjust(1, 2)
    await msg.answer(order_text(o, lang), reply_markup=kb.as_markup())


@router.callback_query(O.confirm, F.data == "ocancel")
async def o_cancel(c: CallbackQuery, state: FSMContext, lang):
    await state.clear()
    await c.message.edit_reply_markup(reply_markup=None)
    await c.message.answer(t("cancelled", lang), reply_markup=main_kb(lang))
    await c.answer()


@router.callback_query(O.confirm, F.data == "oconfirm")
async def o_confirm(c: CallbackQuery, state: FSMContext, bot: Bot, user, lang):
    d = await state.get_data()
    await state.clear()
    await c.message.edit_reply_markup(reply_markup=None)
    await c.answer()
    o = _draft(d, await db.get_setting("prices", {}))
    soft = SERVICES[o["service"]]["cat"] == "soft"
    o.pop("id")
    o["status"] = "await_price" if soft else "await_pay"
    o["user_id"] = c.from_user.id
    from ..common import DEADLINE_DAYS
    o["days"] = DEADLINE_DAYS.get(o["deadline"] or "", 0)
    oid = await db.create_order(**o)
    if o.get("promo"):
        await db.q("UPDATE promos SET uses_left=uses_left-1 WHERE code=?", o["promo"])
    if soft:
        await c.message.answer(t("order_created_soft", lang, id=oid), reply_markup=main_kb(lang))
        await admin_order_card(bot, oid, "🆕 <b>YANGI DASTURIY BUYURTMA</b> — narx qo'ying")
        return
    order = await db.get_order(oid)
    amount = to_pay(order)
    balance = (await db.get_user(c.from_user.id) or {}).get("balance", 0)
    if balance >= amount:  # balans yetadi — darhol yechib, ishni boshlaymiz
        from .payment import process_paid
        await db.add_balance(c.from_user.id, -amount)
        await db.update_order(oid, pay_method="balance")
        await c.message.answer(t("paid_from_balance", lang, p=fmt_sum(amount), b=fmt_sum(balance - amount)),
                               reply_markup=main_kb(lang))
        return await process_paid(bot, oid)
    await c.message.answer(t("order_created", lang, id=oid).split("!")[0] + "!", reply_markup=main_kb(lang))
    await c.message.answer(pay_text(order, lang, balance), reply_markup=pay_kb(order, lang, balance))
    await notify_admins(bot, f"🕐 Yangi buyurtma #{oid} ({service_name(o['service'], 'uz')}, {e(o['topic'][:60])}) — to'lov kutilmoqda")


@router.callback_query(F.data.startswith("ucancel:"))
async def user_cancel(c: CallbackQuery, bot: Bot, lang):
    o = await db.get_order(int(c.data.split(":")[1]))
    if o and o["user_id"] == c.from_user.id and o["status"] in ("await_pay", "await_price"):
        await db.update_order(o["id"], status="cancel")
        await c.message.edit_reply_markup(reply_markup=None)
        await c.message.answer(t("cancelled", lang))
        await notify_admins(bot, f"❌ Mijoz #{o['id']} buyurtmani bekor qildi")
    await c.answer()
