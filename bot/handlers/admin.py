import asyncio
import csv
import io
import time

from aiogram import Bot, F, Router
from aiogram.filters import Command, CommandObject, StateFilter
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import BufferedInputFile, CallbackQuery, Message
from aiogram.utils.keyboard import InlineKeyboardBuilder

from .. import db
from ..ai_gen import generate_file
from ..common import (ADMIN_BTN, ADMIN_IDS, admin_order_kb, e, main_kb, order_text, pay_kb, service_name,
                      set_status, to_pay)
from ..config import CARD_NUMBER, CARD_OWNER, OWNER_IDS, REF_PERCENT, ai_enabled
from ..income import aksiya, bonus_tiers, confirm_payment, credit_topup, handle_income, parse_income
from ..services import SERVICES, fmt_sum
from ..texts import STATUS, t
from .payment import process_paid, rate_kb

router = Router()
router.message.filter(F.from_user.id.in_(ADMIN_IDS))
router.callback_query.filter(F.from_user.id.in_(ADMIN_IDS))


class A(StatesGroup):
    price = State()
    send = State()
    msg = State()
    broadcast = State()
    find = State()
    bal = State()
    umsg = State()
    card = State()
    channel = State()
    ref = State()
    add_admin = State()
    inc_user = State()
    bonus = State()
    aksiya = State()


def _kb(*buttons, cols=3):
    kb = InlineKeyboardBuilder()
    for text, data in buttons:
        kb.button(text=text, callback_data=data)
    kb.adjust(cols)
    return kb.as_markup()


def panel_kb():
    return _kb(("📊 Statistika", "ap:stats"), ("🗂 Buyurtma", "ap:active"), ("👥 Mijozlar", "ap:users"),
               ("💳 To'lovlar", "ap:pays"), ("📣 Xabar", "ap:bc"), ("🎟 Promo", "ap:promos"),
               ("⚙️ Sozlama", "ap:settings"), ("👮 Adminlar", "ap:admins"), ("📥 Eksport", "ap:export"),
               ("ℹ️ Yordam", "ap:help"))


ADMIN_HELP = (
    "<b>Admin yordam</b>\n\n"
    "💳 <b>Avtomatik to'lov.</b> Mijoz «Karta» ni tanlasa, unga takrorlanmas summa beriladi (masalan 49 873). "
    "@HUMOcardbot dan kelgan «pul tushdi» xabarini shu botga <b>forward</b> qiling — bot summani taniydi va "
    "buyurtmani yoki balansni o'zi tasdiqlaydi. humo_login.bat orqali ulasangiz, forward ham shart emas.\n\n"
    "<b>Buyruqlar</b>\n"
    "/user 123456 yoki /user @username — mijoz kartasi\n"
    "/order 12 — buyurtma #12\n"
    "/addbal 123456 10000 — balans (+/-)\n"
    "/promo KOD 20 50 · /delpromo KOD\n"
    "/setprice referat 5000 — narx\n"
    "/ban ID · /unban ID\n\n"
    "💬 Murojaatga javob — xabariga <b>reply</b> qiling.\n"
    "Xizmat kodlari: " + ", ".join(SERVICES)
)


@router.message(F.text == ADMIN_BTN)
@router.message(Command("admin"))
async def admin_panel(m: Message, state: FSMContext):
    await state.clear()
    await m.answer("🛠 <b>Admin panel</b>", reply_markup=panel_kb())


@router.callback_query(F.data == "ap:home")
async def ap_home(c: CallbackQuery, state: FSMContext):
    await state.clear()
    await c.message.edit_text("🛠 <b>Admin panel</b>", reply_markup=panel_kb())
    await c.answer()


BACK = ("⬅️ Panel", "ap:home")


@router.callback_query(F.data == "ap:help")
async def ap_help(c: CallbackQuery):
    await c.message.edit_text(ADMIN_HELP, reply_markup=_kb(BACK))
    await c.answer()


# ======================= STATISTIKA =======================
@router.callback_query(F.data == "ap:stats")
async def ap_stats(c: CallbackQuery):
    now = int(time.time())
    day, week = now - 86400, now - 7 * 86400
    users = (await db.q("SELECT COUNT(*) n FROM users", one=True))["n"]
    new_u = (await db.q("SELECT COUNT(*) n FROM users WHERE created>?", day, one=True))["n"]
    by = await db.q("SELECT status, COUNT(*) n FROM orders GROUP BY status", all=True)
    paid_sql = "SELECT COUNT(*) n, COALESCE(SUM(price-discount),0) s FROM orders WHERE status IN ('paid','work','done')"
    paid = await db.q(paid_sql, one=True)
    p_day = await db.q(paid_sql + " AND updated>?", day, one=True)
    p_week = await db.q(paid_sql + " AND updated>?", week, one=True)
    topups = await db.q("SELECT COALESCE(SUM(amount),0) s FROM payments WHERE kind='topup' AND status='paid'", one=True)
    bal = await db.q("SELECT COALESCE(SUM(balance),0) s FROM users", one=True)
    rating = await db.q("SELECT AVG(rating) a, COUNT(rating) n FROM orders", one=True)
    top = await db.q("SELECT service, COUNT(*) n FROM orders WHERE status IN ('paid','work','done') "
                     "GROUP BY service ORDER BY n DESC LIMIT 5", all=True)
    ai = "🟢" if ai_enabled() and not db.cfg("ai_off", False) else "🔴"
    lines = [
        "📊 <b>Statistika</b>\n",
        f"👥 Mijozlar: <b>{users}</b> (+{new_u} bugun)",
        f"💰 Jami tushum: <b>{fmt_sum(paid['s'])}</b> ({paid['n']} ta)",
        f"📅 24 soat: <b>{fmt_sum(p_day['s'])}</b> · 7 kun: <b>{fmt_sum(p_week['s'])}</b>",
        f"👛 Balans to'ldirildi: {fmt_sum(topups['s'])} · mijozlar balansida: {fmt_sum(bal['s'])}",
        f"⭐ Baho: <b>{(rating['a'] or 0):.1f}</b> ({rating['n']} ta) · AI {ai}\n",
        "<b>Holatlar:</b> " + " · ".join(f"{STATUS[r['status']]['uz']} {r['n']}" for r in by),
        "<b>Top:</b> " + " · ".join(f"{service_name(r['service'], 'uz')} {r['n']}" for r in top),
    ]
    await c.message.edit_text("\n".join(lines), reply_markup=_kb(("🔄 Yangilash", "ap:stats"), BACK, cols=2))
    await c.answer()


# ======================= BUYURTMALAR =======================
@router.callback_query(F.data == "ap:active")
async def ap_active(c: CallbackQuery):
    rows = await db.q("SELECT * FROM orders WHERE status IN ('await_price','checking','paid','work') "
                      "ORDER BY id LIMIT 30", all=True)
    kb = InlineKeyboardBuilder()
    for o in rows:
        kb.button(text=f"#{o['id']} {STATUS[o['status']]['uz'][:2]} {service_name(o['service'], 'uz')[2:14]}",
                  callback_data=f"a:show:{o['id']}")
    kb.button(text=BACK[0], callback_data=BACK[1])
    kb.adjust(2)
    await c.message.edit_text(f"🗂 <b>Faol buyurtmalar</b>: {len(rows)}" if rows else "Faol buyurtma yo'q ✨",
                              reply_markup=kb.as_markup())
    await c.answer()


async def _card(m_or_c, oid: int):
    o = await db.get_order(oid)
    if not o:
        return
    u = await db.get_user(o["user_id"])
    who = f"\n👤 {e((u or {}).get('name') or '')} " + (f"@{u['username']}" if u and u["username"] else "") + \
          f" (<code>{o['user_id']}</code>)"
    target = m_or_c.message if isinstance(m_or_c, CallbackQuery) else m_or_c
    await target.answer(order_text(o, "uz") + who, reply_markup=admin_order_kb(o))


@router.message(Command("order"))
async def cmd_order(m: Message, command: CommandObject):
    if command.args and command.args.strip().lstrip("#").isdigit():
        await _card(m, int(command.args.strip().lstrip("#")))


@router.callback_query(F.data.startswith("a:"))
async def order_action(c: CallbackQuery, state: FSMContext, bot: Bot):
    _, act, oid = c.data.split(":")
    oid = int(oid)
    o = await db.get_order(oid)
    if not o:
        return await c.answer("Topilmadi")
    if act == "show":
        await _card(c, oid)
    elif act == "price":
        await state.set_state(A.price)
        await state.update_data(oid=oid)
        await c.message.answer(f"#{oid} uchun narx va muddatni yozing: <code>2500000 14</code> (so'm, kun)")
    elif act == "okpay":
        if o["status"] == "checking":
            await process_paid(bot, oid)
            await c.message.edit_reply_markup(reply_markup=None)
            await c.message.answer(f"✅ #{oid} to'lovi tasdiqlandi")
    elif act == "badpay":
        if o["status"] == "checking":
            await db.update_order(oid, status="await_pay")
            u = await db.get_user(o["user_id"])
            await bot.send_message(o["user_id"], t("receipt_rejected", u.get("lang") or "uz", id=oid))
            await c.message.edit_reply_markup(reply_markup=None)
            await c.message.answer(f"❌ #{oid} cheki rad etildi")
    elif act == "work":
        await set_status(bot, oid, "work")
        await c.message.answer(f"🛠 #{oid} ishga olindi")
    elif act == "send":
        await state.set_state(A.send)
        await state.update_data(oid=oid)
        await c.message.answer(f"📤 #{oid} uchun tayyor fayl(lar)ni yuboring. Tugagach /done yozing.")
    elif act == "msg":
        await state.set_state(A.msg)
        await state.update_data(oid=oid)
        await c.message.answer(f"✉️ #{oid} mijoziga xabar yozing:")
    elif act == "cancel":
        await set_status(bot, oid, "cancel")
        await c.message.answer(f"🚫 #{oid} bekor qilindi. Pul qaytarish: /addbal {o['user_id']} {to_pay(o)}")
    elif act == "ai":
        await c.answer("🤖 Tayyorlanmoqda, 5–15 daqiqa...")
        asyncio.create_task(_ai_draft(bot, c.message.chat.id, oid))
        return
    await c.answer()


async def _ai_draft(bot: Bot, chat_id: int, oid: int):
    try:
        o = await db.get_order(oid)
        name, data = await generate_file(o)
        await bot.send_document(chat_id, BufferedInputFile(data, name),
                                caption=f"🤖 #{oid} AI qoralama. Tekshirib, «📤 Tayyor faylni yuborish» orqali jo'nating.")
    except Exception as ex:
        await bot.send_message(chat_id, f"⚠️ AI xato: {e(str(ex)[:300])}")


@router.message(A.price, F.text)
async def set_price(m: Message, state: FSMContext, bot: Bot):
    parts = m.text.replace(" so'm", "").split()
    if not parts or not parts[0].isdigit():
        return await m.answer("Format: <code>2500000 14</code>")
    oid = (await state.get_data())["oid"]
    await state.clear()
    price = int(parts[0])
    days = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 7
    await db.update_order(oid, price=price, days=days, status="await_pay")
    o = await db.get_order(oid)
    u = await db.get_user(o["user_id"])
    lang = u.get("lang") or "uz"
    await bot.send_message(o["user_id"], t("price_set", lang, id=oid, amount=fmt_sum(price), days=days),
                           reply_markup=pay_kb(o, lang, u["balance"]))
    await m.answer(f"✅ #{oid}: {fmt_sum(price)}, {days} kun — mijozga yuborildi")


@router.message(A.send, Command("done"))
async def send_done(m: Message, state: FSMContext, bot: Bot):
    d = await state.get_data()
    await state.clear()
    oid = d["oid"]
    if not d.get("sent"):
        return await m.answer("Hech narsa yuborilmadi.")
    await db.update_order(oid, status="done")
    o = await db.get_order(oid)
    u = await db.get_user(o["user_id"])
    await bot.send_message(o["user_id"], t("done", u.get("lang") or "uz", id=oid), reply_markup=rate_kb(oid))
    await m.answer(f"✅ #{oid} yakunlandi")


@router.message(A.send)
async def send_file(m: Message, state: FSMContext):
    d = await state.get_data()
    o = await db.get_order(d["oid"])
    await m.copy_to(o["user_id"])
    await state.update_data(sent=d.get("sent", 0) + 1)
    await m.answer("📨 Yuborildi. Yana yuboring yoki /done")


@router.message(A.msg)
async def msg_client(m: Message, state: FSMContext, bot: Bot):
    oid = (await state.get_data())["oid"]
    await state.clear()
    o = await db.get_order(oid)
    u = await db.get_user(o["user_id"])
    await bot.send_message(o["user_id"], t("support_reply", u.get("lang") or "uz") + f"(#{oid})")
    await m.copy_to(o["user_id"])
    await m.answer("✅ Yuborildi")


# ======================= MIJOZLAR =======================
@router.callback_query(F.data == "ap:users")
async def ap_users(c: CallbackQuery):
    day = int(time.time()) - 86400
    n = (await db.q("SELECT COUNT(*) n FROM users", one=True))["n"]
    nd = (await db.q("SELECT COUNT(*) n FROM users WHERE created>?", day, one=True))["n"]
    banned = (await db.q("SELECT COUNT(*) n FROM users WHERE banned=1", one=True))["n"]
    top = await db.q("SELECT u.id, u.name, COALESCE(SUM(o.price-o.discount),0) s FROM users u "
                     "JOIN orders o ON o.user_id=u.id AND o.status IN ('paid','work','done') "
                     "GROUP BY u.id ORDER BY s DESC LIMIT 5", all=True)
    rich = await db.q("SELECT id, name, balance FROM users WHERE balance>0 ORDER BY balance DESC LIMIT 5", all=True)
    txt = [f"👥 <b>Mijozlar</b>: {n} (+{nd} bugun) · 🚫 {banned}\n", "🏆 <b>Eng ko'p to'laganlar:</b>"]
    txt += [f"  <code>{r['id']}</code> {e(r['name'] or '')[:20]} — {fmt_sum(r['s'])}" for r in top] or ["  —"]
    txt += ["\n👛 <b>Balansi borlar:</b>"]
    txt += [f"  <code>{r['id']}</code> {e(r['name'] or '')[:20]} — {fmt_sum(r['balance'])}" for r in rich] or ["  —"]
    await c.message.edit_text("\n".join(txt), reply_markup=_kb(
        ("🔎 Qidirish", "ap:find"), ("📋 Oxirgilar", "ap:last"), ("📡 Faollik", "ap:alive"), BACK))
    await c.answer()


@router.callback_query(F.data == "ap:last")
async def ap_last(c: CallbackQuery):
    rows = await db.q("SELECT id, name, username FROM users ORDER BY created DESC LIMIT 15", all=True)
    kb = InlineKeyboardBuilder()
    for r in rows:
        kb.button(text=f"{(r['name'] or '?')[:16]}" + (f" @{r['username']}"[:14] if r["username"] else ""),
                  callback_data=f"u:show:{r['id']}")
    kb.button(text="⬅️ Mijozlar", callback_data="ap:users")
    kb.adjust(2)
    await c.message.edit_text("📋 <b>Oxirgi 15 mijoz</b>", reply_markup=kb.as_markup())
    await c.answer()


@router.callback_query(F.data == "ap:alive")
async def ap_alive(c: CallbackQuery, bot: Bot):
    await c.answer("Tekshirilmoqda...")
    users = await db.q("SELECT id FROM users", all=True)
    msg = await c.message.answer(f"📡 {len(users)} ta mijoz tekshirilmoqda...")
    alive = 0
    for u in users:
        try:
            await bot.send_chat_action(u["id"], "typing")
            alive += 1
        except Exception:
            pass
        await asyncio.sleep(0.04)
    await msg.edit_text(f"📡 <b>Faollik</b>\n✅ Faol: {alive}\n⛔ Botni bloklagan: {len(users) - alive}")


@router.callback_query(F.data == "ap:find")
async def ap_find(c: CallbackQuery, state: FSMContext):
    await state.set_state(A.find)
    await c.message.answer("🔎 Mijozning ID, @username yoki ismini yozing:")
    await c.answer()


async def _find_users(qtext: str):
    qtext = qtext.strip()
    if qtext.lstrip("-").isdigit():
        return await db.q("SELECT * FROM users WHERE id=?", int(qtext), all=True)
    if qtext.startswith("@"):
        return await db.q("SELECT * FROM users WHERE lower(username)=lower(?)", qtext[1:], all=True)
    return await db.q("SELECT * FROM users WHERE name LIKE ? LIMIT 10", f"%{qtext}%", all=True)


@router.message(A.find, F.text)
async def find_user(m: Message, state: FSMContext):
    await state.clear()
    rows = await _find_users(m.text)
    if not rows:
        return await m.answer("Topilmadi 🤷")
    if len(rows) == 1:
        return await user_card(m, rows[0]["id"])
    kb = InlineKeyboardBuilder()
    for r in rows:
        kb.button(text=f"{(r['name'] or '?')[:20]} ({r['id']})", callback_data=f"u:show:{r['id']}")
    kb.adjust(1)
    await m.answer("Bir nechta topildi:", reply_markup=kb.as_markup())


@router.message(Command("user"))
async def cmd_user(m: Message, command: CommandObject):
    rows = await _find_users(command.args or "")
    if not rows:
        return await m.answer("Topilmadi. Format: /user 123456 yoki /user @username")
    await user_card(m, rows[0]["id"])


async def user_card(target: Message, uid: int, edit=False):
    u = await db.get_user(uid)
    if not u:
        return await target.answer("Topilmadi")
    st = await db.q("SELECT COUNT(*) n, COALESCE(SUM(CASE WHEN status IN ('paid','work','done') "
                    "THEN price-discount END),0) s FROM orders WHERE user_id=?", uid, one=True)
    refs = (await db.q("SELECT COUNT(*) n FROM users WHERE ref_by=?", uid, one=True))["n"]
    tops = (await db.q("SELECT COALESCE(SUM(amount),0) s FROM payments WHERE user_id=? AND kind='topup' "
                       "AND status='paid'", uid, one=True))["s"]
    txt = (f"👤 <b>{e(u['name'] or '')}</b>" + (f" @{u['username']}" if u["username"] else "") +
           f"\n🆔 <code>{uid}</code> · 🌐 {u['lang'] or '—'} · 📅 {time.strftime('%d.%m.%Y', time.localtime(u['created'] or 0))}"
           f"\n👛 Balans: <b>{fmt_sum(u['balance'])}</b>"
           f"\n📦 Buyurtmalar: {st['n']} · 💰 to'lagan: {fmt_sum(st['s'])}"
           f"\n➕ To'ldirgan: {fmt_sum(tops)} · 🎁 taklif qilgan: {refs}"
           f"\n{'🚫 BLOKLANGAN' if u['banned'] else '✅ Faol'}" + (" · 👮 admin" if uid in ADMIN_IDS else ""))
    kb = _kb(("➕ Pul", f"u:add:{uid}"), ("➖ Pul", f"u:sub:{uid}"), ("✉️ Xabar", f"u:msg:{uid}"),
             ("📦 Buyurtmalar", f"u:orders:{uid}"),
             ("✅ Blokdan chiqar" if u["banned"] else "🚫 Bloklash", f"u:ban:{uid}"),
             ("🔄", f"u:show:{uid}"))
    if edit:
        await target.edit_text(txt, reply_markup=kb)
    else:
        await target.answer(txt, reply_markup=kb)


@router.callback_query(F.data.startswith("u:"))
async def user_action(c: CallbackQuery, state: FSMContext):
    _, act, uid = c.data.split(":")
    uid = int(uid)
    if act == "show":
        await user_card(c.message, uid, edit=c.message.text and c.message.text.startswith("👤"))
    elif act in ("add", "sub"):
        await state.set_state(A.bal)
        await state.update_data(uid=uid, sign=1 if act == "add" else -1)
        await c.message.answer(f"{'➕' if act == 'add' else '➖'} <code>{uid}</code> balansiga qancha? (so'mda, faqat son)")
    elif act == "msg":
        await state.set_state(A.umsg)
        await state.update_data(uid=uid)
        await c.message.answer(f"✉️ <code>{uid}</code> ga xabar yozing (matn, rasm, fayl):")
    elif act == "orders":
        rows = await db.q("SELECT * FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 15", uid, all=True)
        kb = InlineKeyboardBuilder()
        for o in rows:
            kb.button(text=f"#{o['id']} {STATUS[o['status']]['uz'][:2]} {service_name(o['service'], 'uz')[2:14]}",
                      callback_data=f"a:show:{o['id']}")
        kb.adjust(2)
        await c.message.answer(f"📦 {len(rows)} ta buyurtma" if rows else "Buyurtma yo'q", reply_markup=kb.as_markup())
    elif act == "ban":
        u = await db.get_user(uid)
        await db.q("UPDATE users SET banned=? WHERE id=?", 0 if u["banned"] else 1, uid)
        await user_card(c.message, uid, edit=True)
    await c.answer()


@router.message(A.bal, F.text)
async def bal_amount(m: Message, state: FSMContext, bot: Bot):
    txt = m.text.replace(" ", "")
    if not txt.isdigit():
        return await m.answer("Faqat son yozing, masalan 25000")
    d = await state.get_data()
    await state.clear()
    amount = int(txt) * d["sign"]
    await db.add_balance(d["uid"], amount)
    u = await db.get_user(d["uid"])
    if amount > 0:
        try:
            await bot.send_message(d["uid"], t("admin_credit", u.get("lang") or "uz", amount=fmt_sum(amount),
                                               b=fmt_sum(u["balance"])))
        except Exception:
            pass
    await m.answer(f"✅ {'+' if amount > 0 else ''}{fmt_sum(amount)} · yangi balans: <b>{fmt_sum(u['balance'])}</b>")
    await user_card(m, d["uid"])


@router.message(A.umsg)
async def user_msg(m: Message, state: FSMContext, bot: Bot):
    uid = (await state.get_data())["uid"]
    await state.clear()
    u = await db.get_user(uid)
    try:
        await bot.send_message(uid, t("support_reply", (u or {}).get("lang") or "uz"))
        await m.copy_to(uid)
        await m.answer("✅ Yuborildi")
    except Exception as ex:
        await m.answer(f"⚠️ Yuborilmadi: {e(str(ex))}")


# ======================= TO'LOVLAR =======================
@router.callback_query(F.data == "ap:pays")
async def ap_pays(c: CallbackQuery):
    now = int(time.time())
    pend = await db.q("SELECT p.*, u.name FROM payments p LEFT JOIN users u ON u.id=p.user_id "
                      "WHERE p.status='pending' AND p.created>? ORDER BY p.id DESC LIMIT 10", now - 48 * 3600, all=True)
    inc = await db.q("SELECT * FROM incomes ORDER BY id DESC LIMIT 10", all=True)
    unm = [i for i in inc if not i["payment_id"] and not i["credited_user"]]
    txt = ["💳 <b>To'lovlar</b>\n", f"⏳ <b>Kutilmoqda</b> ({len(pend)}):"]
    txt += [f"  {fmt_sum(p['amount'])} — {'#' + str(p['order_id']) if p['order_id'] else '👛 balans'} · "
            f"{e((p['name'] or '')[:15])}" for p in pend] or ["  —"]
    txt += ["\n📥 <b>Oxirgi tushumlar:</b>"]
    for i in inc:
        mark = "✅" if i["payment_id"] or i["credited_user"] else "⚠️"
        txt.append(f"  {mark} +{fmt_sum(i['amount'])} · {i['when_text']}" + (f" · *{i['card']}" if i["card"] else ""))
    if not inc:
        txt.append("  —")
    txt.append("\n💡 @HUMOcardbot xabarini shu yerga forward qiling — bot o'zi aniqlaydi.")
    kb = InlineKeyboardBuilder()
    for i in unm[:6]:
        kb.button(text=f"👤 +{i['amount']:,} ni kiritish".replace(",", " "), callback_data=f"inc:credit:{i['id']}")
    kb.button(text="🔄 Yangilash", callback_data="ap:pays")
    kb.button(text=BACK[0], callback_data=BACK[1])
    kb.adjust(1)
    await c.message.edit_text("\n".join(txt), reply_markup=kb.as_markup())
    await c.answer()


@router.callback_query(F.data.startswith("inc:credit:"))
async def inc_credit(c: CallbackQuery, state: FSMContext):
    iid = int(c.data.split(":")[2])
    i = await db.q("SELECT * FROM incomes WHERE id=?", iid, one=True)
    if not i or i["payment_id"] or i["credited_user"]:
        return await c.answer("Allaqachon kiritilgan")
    await state.set_state(A.inc_user)
    await state.update_data(iid=iid)
    await c.message.answer(f"👤 +{fmt_sum(i['amount'])} ni kimning balansiga kiritay? ID yoki @username yozing:")
    await c.answer()


@router.message(A.inc_user, F.text)
async def inc_user(m: Message, state: FSMContext, bot: Bot):
    rows = await _find_users(m.text)
    if len(rows) != 1:
        return await m.answer("Aniq bitta mijoz topilmadi. ID yoki @username yozing.")
    iid = (await state.get_data())["iid"]
    await state.clear()
    i = await db.q("SELECT * FROM incomes WHERE id=?", iid, one=True)
    uid = rows[0]["id"]
    await db.q("UPDATE incomes SET credited_user=? WHERE id=?", uid, iid)
    wait = await db.q("SELECT id FROM orders WHERE user_id=? AND status='await_pay' ORDER BY id DESC", uid, one=True)
    bonus = await credit_topup(bot, uid, i["amount"], wait["id"] if wait else None)
    u = await db.get_user(uid)
    await m.answer(f"✅ +{fmt_sum(i['amount'])}" + (f" (+{fmt_sum(bonus)} bonus)" if bonus else "") +
                   f" → {e(u['name'] or '')} · balans {fmt_sum(u['balance'])}")


@router.callback_query(F.data.startswith("payok:") | F.data.startswith("payno:"))
async def topup_receipt(c: CallbackQuery, bot: Bot):
    pid = int(c.data.split(":")[1])
    pay = await db.q("SELECT * FROM payments WHERE id=? AND status='pending'", pid, one=True)
    await c.message.edit_reply_markup(reply_markup=None)
    if not pay:
        return await c.answer("Allaqachon ko'rib chiqilgan")
    if c.data.startswith("payok:"):
        await confirm_payment(bot, pay, None, "chek bo'yicha admin")
    else:
        await db.q("UPDATE payments SET status='rejected' WHERE id=?", pid)
        u = await db.get_user(pay["user_id"])
        try:
            await bot.send_message(pay["user_id"], t("topup_rejected", (u or {}).get("lang") or "uz"))
        except Exception:
            pass
    await c.answer("✅")


async def _income_filter(m: Message):
    text = m.text or m.caption or ""
    return {"inc_text": text} if parse_income(text) else False


@router.message(StateFilter(None), _income_filter)
async def forwarded_income(m: Message, bot: Bot, inc_text: str):
    res = await handle_income(bot, inc_text, "forward")
    if res == "duplicate":
        await m.answer("♻️ Bu tushum oldin qayd etilgan.")
    elif res == "unmatched":
        await m.answer("⚠️ Summa kutilayotgan to'lovlarga mos kelmadi — yuqoridagi tugma orqali mijozga kiriting.")


# ======================= XABAR / PROMO =======================
@router.callback_query(F.data == "ap:bc")
async def ap_bc(c: CallbackQuery, state: FSMContext):
    await state.set_state(A.broadcast)
    await c.message.answer("📣 Hammaga yuboriladigan xabarni yuboring (matn, rasm, video). Bekor: /admin")
    await c.answer()


@router.message(A.broadcast)
async def do_broadcast(m: Message, state: FSMContext):
    await state.clear()
    users = await db.q("SELECT id FROM users WHERE banned=0", all=True)
    info = await m.answer(f"⏳ {len(users)} kishiga yuborilmoqda...")
    ok = 0
    for u in users:
        try:
            await m.copy_to(u["id"])
            ok += 1
        except Exception:
            pass
        await asyncio.sleep(0.05)
    await info.edit_text(f"✅ Yuborildi: {ok} / {len(users)}")


@router.callback_query(F.data == "ap:promos")
async def ap_promos(c: CallbackQuery):
    rows = await db.q("SELECT * FROM promos ORDER BY code", all=True)
    txt = "\n".join(f"<code>{r['code']}</code> — {r['percent']}%, qoldi {r['uses_left']}" for r in rows) or "Promokod yo'q"
    await c.message.edit_text("🎟 <b>Promokodlar</b>\n\n" + txt + "\n\nYangi: <code>/promo KOD 20 50</code>\n"
                              "O'chirish: <code>/delpromo KOD</code>", reply_markup=_kb(BACK))
    await c.answer()


# ======================= SOZLAMALAR =======================
def _settings_text():
    card = db.cfg("card", CARD_NUMBER) or "—"
    owner = db.cfg("card_owner", CARD_OWNER) or "—"
    ch = db.cfg("channel", "") or "—"
    ai = "🔴 o'chiq (kalit yo'q)" if not ai_enabled() else ("🔴 o'chirilgan" if db.cfg("ai_off", False) else "🟢 yoqilgan")
    tiers = ", ".join(f"{m // 1000}k+ → {p}%" for m, p in sorted(bonus_tiers())) or "o'chiq"
    a = aksiya()
    ak = (f"+{a['pct']}% ({fmt_sum(a.get('min', 0))} dan), {time.strftime('%d.%m %H:%M', time.localtime(a['until']))} gacha"
          if a else "yo'q")
    return (f"⚙️ <b>Sozlamalar</b>\n\n💳 Karta: <code>{e(card)}</code>\n👤 Egasi: {e(owner)}\n"
            f"📢 Majburiy obuna: {e(ch)}\n🎁 Referal: {db.cfg('ref_percent', REF_PERCENT)}%\n⚡ AI rejim: {ai}\n"
            f"💎 To'ldirish bonusi: {tiers}\n🔥 Aksiya: {ak}")


@router.callback_query(F.data == "ap:settings")
async def ap_settings(c: CallbackQuery):
    await c.message.edit_text(_settings_text(), reply_markup=_kb(
        ("💳 Karta", "st:card"), ("📢 Kanal", "st:channel"), ("🎁 Referal %", "st:ref"),
        ("⚡ AI on/off", "st:ai"), ("💎 Bonus %", "st:bonus"), ("🔥 Aksiya", "st:aksiya"), BACK))
    await c.answer()


@router.callback_query(F.data.startswith("st:"))
async def st_action(c: CallbackQuery, state: FSMContext):
    act = c.data.split(":")[1]
    if act == "card":
        await state.set_state(A.card)
        await c.message.answer("💳 Karta raqami va egasini yozing:\n<code>9860 1234 5678 9012 | Javohir R.</code>")
    elif act == "channel":
        await state.set_state(A.channel)
        await c.message.answer("📢 Majburiy obuna kanali: <code>@kanal_nomi</code> yozing (bot kanalda admin bo'lsin).\n"
                               "O'chirish uchun: <code>-</code>")
    elif act == "ref":
        await state.set_state(A.ref)
        await c.message.answer("🎁 Referal foizini yozing (0–50):")
    elif act == "bonus":
        await state.set_state(A.bonus)
        await c.message.answer("💎 Balans to'ldirish bonusi: <code>summa:foiz</code> juftliklarini yozing.\n"
                               "Masalan: <code>10000:20 20000:25 50000:30</code>\nO'chirish: <code>0</code>")
    elif act == "aksiya":
        await state.set_state(A.aksiya)
        await c.message.answer("🔥 Aksiya: <code>foiz soat [min_summa]</code>\n"
                               "Masalan: <code>30 24 20000</code> — 24 soat davomida 20 000 dan katta to'lovlarga yana +30%.\n"
                               "To'xtatish: <code>0</code>. Mijozlarga e'lonni «📣 Xabar» orqali yuboring.")
    elif act == "ai":
        await db.set_setting("ai_off", not db.cfg("ai_off", False))
        await c.message.edit_text(_settings_text(), reply_markup=c.message.reply_markup)
    await c.answer()


@router.message(A.card, F.text)
async def st_card(m: Message, state: FSMContext):
    await state.clear()
    card, _, owner = m.text.partition("|")
    await db.set_setting("card", card.strip())
    if owner.strip():
        await db.set_setting("card_owner", owner.strip())
    await m.answer("✅ Saqlandi\n\n" + _settings_text())


@router.message(A.channel, F.text)
async def st_channel(m: Message, state: FSMContext, bot: Bot):
    await state.clear()
    ch = m.text.strip()
    if ch == "-":
        await db.set_setting("channel", "")
        return await m.answer("✅ Majburiy obuna o'chirildi")
    if not ch.startswith("@") and not ch.lstrip("-").isdigit():
        ch = "@" + ch.split("/")[-1]
    try:
        me = await bot.get_me()
        member = await bot.get_chat_member(ch, me.id)
        if member.status not in ("administrator", "creator"):
            return await m.answer("⚠️ Bot bu kanalda admin emas. Avval botni kanalga admin qiling.")
    except Exception as ex:
        return await m.answer(f"⚠️ Kanal topilmadi yoki bot unda yo'q: {e(str(ex)[:150])}")
    await db.set_setting("channel", ch)
    await m.answer(f"✅ Majburiy obuna: {e(ch)}")


@router.message(A.bonus, F.text)
async def st_bonus(m: Message, state: FSMContext):
    txt = m.text.strip()
    if txt == "0":
        tiers = []
    else:
        try:
            tiers = [[int(a), int(b)] for a, b in (x.split(":") for x in txt.replace(",", " ").split())]
            assert all(0 < p <= 100 and s_ >= 0 for s_, p in tiers)
        except Exception:
            return await m.answer("Format: <code>10000:20 20000:25 50000:30</code> yoki <code>0</code>")
    await state.clear()
    await db.set_setting("bonus_tiers", tiers)
    await m.answer("✅ Saqlandi\n\n" + _settings_text())


@router.message(A.aksiya, F.text)
async def st_aksiya(m: Message, state: FSMContext):
    parts = m.text.split()
    if parts == ["0"]:
        await state.clear()
        await db.set_setting("aksiya", None)
        return await m.answer("✅ Aksiya to'xtatildi")
    try:
        pct, hours = int(parts[0]), float(parts[1])
        mn = int(parts[2]) if len(parts) > 2 else 20000
        assert 0 < pct <= 100 and 0 < hours <= 24 * 31
    except Exception:
        return await m.answer("Format: <code>30 24 20000</code> yoki <code>0</code>")
    await state.clear()
    await db.set_setting("aksiya", {"pct": pct, "min": mn, "until": int(time.time() + hours * 3600)})
    await m.answer("✅ Aksiya yoqildi\n\n" + _settings_text())


@router.message(A.ref, F.text)
async def st_ref(m: Message, state: FSMContext):
    if not m.text.strip().isdigit() or not 0 <= int(m.text) <= 50:
        return await m.answer("0 dan 50 gacha son yozing")
    await state.clear()
    await db.set_setting("ref_percent", int(m.text))
    await m.answer(f"✅ Referal: {m.text}%")


# ======================= ADMINLAR =======================
@router.callback_query(F.data == "ap:admins")
async def ap_admins(c: CallbackQuery):
    kb = InlineKeyboardBuilder()
    lines = ["👮 <b>Adminlar</b>\n"]
    for aid in ADMIN_IDS:
        u = await db.get_user(aid)
        name = e((u or {}).get("name") or "?") + (f" @{u['username']}" if u and u["username"] else "")
        lines.append(f"{'👑' if aid in OWNER_IDS else '👮'} {name} (<code>{aid}</code>)")
        if aid not in OWNER_IDS and c.from_user.id in OWNER_IDS:
            kb.button(text=f"❌ {((u or {}).get('name') or str(aid))[:18]}", callback_data=f"adm:del:{aid}")
    if c.from_user.id in OWNER_IDS:
        kb.button(text="➕ Admin qo'shish", callback_data="adm:add")
    kb.button(text=BACK[0], callback_data=BACK[1])
    kb.adjust(2)
    lines.append("\n👑 — asosiy egasi (faqat u admin qo'sha oladi)")
    await c.message.edit_text("\n".join(lines), reply_markup=kb.as_markup())
    await c.answer()


async def _save_admins():
    await db.set_setting("admins", [a for a in ADMIN_IDS if a not in OWNER_IDS])


@router.callback_query(F.data.startswith("adm:"))
async def adm_action(c: CallbackQuery, state: FSMContext):
    if c.from_user.id not in OWNER_IDS:
        return await c.answer("Faqat asosiy egasi", show_alert=True)
    parts = c.data.split(":")
    if parts[1] == "add":
        await state.set_state(A.add_admin)
        await c.message.answer("➕ Yangi adminning ID yoki @username ini yozing (u avval botga /start bosgan bo'lsin):")
        await c.answer()
    else:
        aid = int(parts[2])
        if aid in ADMIN_IDS and aid not in OWNER_IDS:
            ADMIN_IDS.remove(aid)
            await _save_admins()
        await ap_admins(c)


@router.message(A.add_admin, F.text)
async def add_admin(m: Message, state: FSMContext, bot: Bot):
    rows = await _find_users(m.text)
    if len(rows) != 1:
        return await m.answer("Topilmadi. U avval botga /start bossin, so'ng ID yoki @username yozing.")
    await state.clear()
    aid = rows[0]["id"]
    if aid not in ADMIN_IDS:
        ADMIN_IDS.append(aid)
        await _save_admins()
    try:
        await bot.send_message(aid, "👮 Siz admin qilindingiz! /start bosing — pastda «🛠 Admin panel» chiqadi.")
    except Exception:
        pass
    await m.answer(f"✅ {e(rows[0]['name'] or '')} admin qilindi")


# ======================= EKSPORT =======================
@router.callback_query(F.data == "ap:export")
async def ap_export(c: CallbackQuery):
    await c.answer("Tayyorlanmoqda...")
    stamp = time.strftime("%Y-%m-%d")
    for name, sql in (("buyurtmalar", "SELECT * FROM orders ORDER BY id"),
                      ("mijozlar", "SELECT * FROM users ORDER BY created"),
                      ("tolovlar", "SELECT * FROM payments ORDER BY id")):
        rows = await db.q(sql, all=True)
        if not rows:
            continue
        buf = io.StringIO()
        w = csv.DictWriter(buf, fieldnames=list(rows[0].keys()), delimiter=";")
        w.writeheader()
        w.writerows(rows)
        data = ("﻿" + buf.getvalue()).encode("utf-8")  # Excel uchun BOM
        await c.message.answer_document(BufferedInputFile(data, f"{name}_{stamp}.csv"), caption=f"📥 {name}: {len(rows)}")


# ======================= BUYRUQLAR =======================
@router.message(Command("promo"))
async def cmd_promo(m: Message, command: CommandObject):
    p = (command.args or "").split()
    if len(p) < 2 or not p[1].isdigit():
        return await m.answer("Format: /promo KOD 20 50")
    uses = int(p[2]) if len(p) > 2 and p[2].isdigit() else 100
    await db.q("INSERT OR REPLACE INTO promos(code,percent,uses_left) VALUES(?,?,?)", p[0].upper(), int(p[1]), uses)
    await m.answer(f"✅ <code>{p[0].upper()}</code> — {p[1]}%, {uses} marta")


@router.message(Command("delpromo"))
async def cmd_delpromo(m: Message, command: CommandObject):
    await db.q("DELETE FROM promos WHERE code=?", (command.args or "").strip().upper())
    await m.answer("🗑 O'chirildi")


@router.message(Command("setprice"))
async def cmd_setprice(m: Message, command: CommandObject):
    p = (command.args or "").split()
    if len(p) != 2 or p[0] not in SERVICES or not p[1].isdigit():
        return await m.answer("Format: /setprice referat 5000\nKodlar: " + ", ".join(SERVICES))
    prices = await db.get_setting("prices", {})
    prices[p[0]] = int(p[1])
    await db.set_setting("prices", prices)
    await m.answer(f"✅ {service_name(p[0], 'uz')}: {fmt_sum(int(p[1]))} / birlik")


@router.message(Command("ban", "unban"))
async def cmd_ban(m: Message, command: CommandObject):
    if not (command.args or "").strip().isdigit():
        return await m.answer("Format: /ban 123456")
    await db.q("UPDATE users SET banned=? WHERE id=?", 1 if command.command == "ban" else 0, int(command.args))
    await m.answer("✅")


@router.message(Command("addbal"))
async def cmd_addbal(m: Message, command: CommandObject, bot: Bot):
    p = (command.args or "").split()
    if len(p) != 2 or not p[0].isdigit() or not p[1].lstrip("-").isdigit():
        return await m.answer("Format: /addbal 123456 10000")
    await db.add_balance(int(p[0]), int(p[1]))
    u = await db.get_user(int(p[0]))
    if u and int(p[1]) > 0:
        try:
            await bot.send_message(u["id"], t("admin_credit", u.get("lang") or "uz", amount=fmt_sum(int(p[1])),
                                              b=fmt_sum(u["balance"])))
        except Exception:
            pass
    await m.answer(f"✅ Balans: {fmt_sum((u or {}).get('balance', 0))}")


# ======================= MUROJAATGA JAVOB (reply) =======================
async def _is_support_reply(m: Message):
    if not m.reply_to_message:
        return False
    r = await db.q("SELECT user_id FROM support WHERE admin_msg=?", m.reply_to_message.message_id, one=True)
    return {"r": r} if r else False


@router.message(_is_support_reply)
async def support_reply(m: Message, bot: Bot, r: dict):
    u = await db.get_user(r["user_id"])
    try:
        await bot.send_message(r["user_id"], t("support_reply", (u or {}).get("lang") or "uz"))
        await m.copy_to(r["user_id"])
        await m.answer("✅ Javob yuborildi")
    except Exception as ex:
        await m.answer(f"⚠️ Yuborilmadi: {e(str(ex))}")
