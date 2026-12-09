"""Bepul vositalar: faylni PDF ga o'tkazish va ZIP qilish."""
import io

from aiogram import Bot, F, Router
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import BufferedInputFile, CallbackQuery, Message
from aiogram.utils.keyboard import InlineKeyboardBuilder

from ..common import cancel_kb, main_kb
from ..convert import images_to_pdf, make_zip, pdf_name, to_pdf
from ..texts import all_langs, t

router = Router()
MAX_DL = 20 * 1024 * 1024  # Telegram bot API yuklab olish chegarasi
MAX_ZIP = 45 * 1024 * 1024


class Tools(StatesGroup):
    pdf = State()
    zip = State()


async def _download(bot: Bot, file_id: str) -> bytes:
    buf = io.BytesIO()
    await bot.download(file_id, destination=buf)
    return buf.getvalue()


def _btn(text: str, data: str):
    kb = InlineKeyboardBuilder()
    kb.button(text=text, callback_data=data)
    return kb.as_markup()


# ---------------- PDF ----------------
@router.message(F.text.in_(all_langs("m_pdf")))
async def pdf_start(m: Message, state: FSMContext, lang):
    await state.clear()
    await state.set_state(Tools.pdf)
    await state.update_data(imgs=[])
    await m.answer(t("pdf_ask", lang), reply_markup=cancel_kb(lang))


@router.message(Tools.pdf, F.document)
async def pdf_doc(m: Message, state: FSMContext, bot: Bot, lang):
    d = m.document
    if (d.file_size or 0) > MAX_DL:
        return await m.answer(t("file_big", lang))
    if (d.mime_type or "").startswith("image/"):  # rasm fayl sifatida yuborilgan
        return await _add_image(m, state, lang, d.file_id)
    wait = await m.answer(t("pdf_wait", lang))
    try:
        data = await _download(bot, d.file_id)
        pdf = await to_pdf(data, d.file_name or "file")
    except Exception as ex:
        print("PDF tool:", repr(ex))
        return await wait.edit_text(t("pdf_bad", lang))
    await wait.delete()
    await m.answer_document(BufferedInputFile(pdf, pdf_name(d.file_name or "file.pdf")), caption="📑 PDF ✅")


@router.message(Tools.pdf, F.photo)
async def pdf_photo(m: Message, state: FSMContext, lang):
    await _add_image(m, state, lang, m.photo[-1].file_id)


async def _add_image(m: Message, state: FSMContext, lang, file_id: str):
    imgs = (await state.get_data()).get("imgs", []) + [file_id]
    await state.update_data(imgs=imgs)
    # albom yuborilganda har rasm uchun xabar chiqmasin — faqat oxirgisiga tugma
    await m.answer(t("imgs_added", lang, n=len(imgs)), reply_markup=_btn(t("imgs_btn", lang), "tool:imgpdf"))


@router.callback_query(Tools.pdf, F.data == "tool:imgpdf")
async def pdf_images(c: CallbackQuery, state: FSMContext, bot: Bot, lang):
    imgs = (await state.get_data()).get("imgs", [])
    await c.answer()
    if not imgs:
        return await c.message.answer(t("zip_empty", lang))
    await state.update_data(imgs=[])
    await c.message.edit_reply_markup(reply_markup=None)
    wait = await c.message.answer(t("pdf_wait", lang))
    try:
        pdf = await images_to_pdf([await _download(bot, f) for f in imgs])
    except Exception as ex:
        print("PDF rasm:", repr(ex))
        return await wait.edit_text(t("pdf_bad", lang))
    await wait.delete()
    await c.message.answer_document(BufferedInputFile(pdf, "rasmlar.pdf"), caption=f"📑 PDF ✅ ({len(imgs)})")


# ---------------- ZIP ----------------
@router.message(F.text.in_(all_langs("m_zip")))
async def zip_start(m: Message, state: FSMContext, lang):
    await state.clear()
    await state.set_state(Tools.zip)
    await state.update_data(files=[], size=0)
    await m.answer(t("zip_ask", lang), reply_markup=cancel_kb(lang))


@router.message(Tools.zip, F.document | F.photo | F.video | F.audio | F.voice)
async def zip_add(m: Message, state: FSMContext, lang):
    if m.document:
        f, name = m.document, m.document.file_name or f"file_{m.message_id}"
    elif m.photo:
        f, name = m.photo[-1], f"photo_{m.message_id}.jpg"
    elif m.video:
        f, name = m.video, m.video.file_name or f"video_{m.message_id}.mp4"
    elif m.audio:
        f, name = m.audio, m.audio.file_name or f"audio_{m.message_id}.mp3"
    else:
        f, name = m.voice, f"voice_{m.message_id}.ogg"
    size = f.file_size or 0
    if size > MAX_DL:
        return await m.answer(t("file_big", lang))
    d = await state.get_data()
    if d.get("size", 0) + size > MAX_ZIP:
        return await m.answer(t("zip_big", lang))
    files = d.get("files", []) + [[f.file_id, name]]
    await state.update_data(files=files, size=d.get("size", 0) + size)
    await m.answer(t("zip_added", lang, n=len(files)), reply_markup=_btn(t("zip_btn", lang), "tool:zip"))


@router.callback_query(Tools.zip, F.data == "tool:zip")
async def zip_make(c: CallbackQuery, state: FSMContext, bot: Bot, lang):
    files = (await state.get_data()).get("files", [])
    await c.answer()
    if not files:
        return await c.message.answer(t("zip_empty", lang))
    await state.clear()
    await c.message.edit_reply_markup(reply_markup=None)
    wait = await c.message.answer("⏳")
    data = make_zip([(name, await _download(bot, fid)) for fid, name in files])
    await wait.delete()
    await c.message.answer_document(BufferedInputFile(data, "archive.zip"), caption=f"🗜 ZIP ✅ ({len(files)})",
                                    reply_markup=main_kb(lang))
