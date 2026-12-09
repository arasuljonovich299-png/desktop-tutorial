"""AI yordamida Word (.docx), test va PowerPoint (.pptx) fayllarini tayyorlash.

OpenAI bilan mos har qanday API ishlaydi (FreeLLMAPI, OpenRouter, Groq, OpenAI...).
"""
import asyncio
import datetime as dt
import io
import json
import logging
import random
import re

import aiohttp
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from pptx import Presentation
from pptx.dml.color import RGBColor as PRGB
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Emu, Inches, Pt as PPt

from .config import AI_API_KEY, AI_BASE_URL, AI_MODEL, OPENAI_API_KEY, OPENAI_IMAGE_MODEL, OPENAI_TEXT_MODEL
from .services import SERVICES

WORDS_PER_PAGE = 260

LANG_PROMPT = {
    "uz_lat": "o'zbek tilida, LOTIN alifbosida (adabiy til, imlo qoidalariga rioya qilib)",
    "uz_cyr": "o'zbek tilida, KIRILL alifbosida (ўзбек тилида, кирилл ёзувида)",
    "ru": "на русском языке",
    "en": "in English",
    "kaa": "qoraqalpoq tilida (lotin alifbosida)",
    "kk": "на казахском языке (қазақ тілінде, кириллица)",
    "ky": "на кыргызском языке (кыргыз тилинде)",
    "tg": "на таджикском языке (бо забони тоҷикӣ, кириллица)",
    "tk": "in Turkmen language (türkmen dilinde, Latin script)",
    "tr": "in Turkish (Türkçe)",
    "de": "in German (auf Deutsch)",
    "fr": "in French (en français)",
    "ar": "in Arabic (باللغة العربية)",
}
# sarlavhalar uchun yaqin til (o'z jadvalimiz faqat uz/ru/en)
LBL_BASE = {"uz_lat": "uz", "uz_cyr": "uz", "kaa": "uz", "ru": "ru", "kk": "ru", "ky": "ru", "tg": "ru"}

# Ish turining nomi (titul varag'i uchun)
KIND_TITLE = {
    "kurs": {"uz": "KURS ISHI", "ru": "КУРСОВАЯ РАБОТА", "en": "COURSE PAPER"},
    "referat": {"uz": "REFERAT", "ru": "РЕФЕРАТ", "en": "ESSAY"},
    "mustaqil": {"uz": "MUSTAQIL ISH", "ru": "САМОСТОЯТЕЛЬНАЯ РАБОТА", "en": "INDEPENDENT WORK"},
    "diplom": {"uz": "BITIRUV MALAKAVIY ISHI", "ru": "ВЫПУСКНАЯ КВАЛИФИКАЦИОННАЯ РАБОТА", "en": "GRADUATION THESIS"},
    "amaliyot": {"uz": "AMALIYOT HISOBOTI", "ru": "ОТЧЁТ ПО ПРАКТИКЕ", "en": "INTERNSHIP REPORT"},
    "maqola": {"uz": "MAQOLA", "ru": "СТАТЬЯ", "en": "ARTICLE"},
    "tezis": {"uz": "TEZIS", "ru": "ТЕЗИСЫ", "en": "ABSTRACT"},
    "dars": {"uz": "DARS ISHLANMASI", "ru": "ПЛАН-КОНСПЕКТ УРОКА", "en": "LESSON PLAN"},
    "test": {"uz": "TEST SAVOLLARI", "ru": "ТЕСТОВЫЕ ВОПРОСЫ", "en": "TEST QUESTIONS"},
    "esse": {"uz": "ESSE", "ru": "ЭССЕ", "en": "ESSAY"},
    "keys": {"uz": "KEYS (CASE STUDY)", "ru": "КЕЙС", "en": "CASE STUDY"},
    "glossariy": {"uz": "GLOSSARIY", "ru": "ГЛОССАРИЙ", "en": "GLOSSARY"},
    "krossvord": {"uz": "KROSSVORD", "ru": "КРОССВОРД", "en": "CROSSWORD"},
}

L = {  # sarlavhalar
    "contents": {"uz": "MUNDARIJA", "ru": "СОДЕРЖАНИЕ", "en": "CONTENTS"},
    "intro": {"uz": "KIRISH", "ru": "ВВЕДЕНИЕ", "en": "INTRODUCTION"},
    "concl": {"uz": "XULOSA", "ru": "ЗАКЛЮЧЕНИЕ", "en": "CONCLUSION"},
    "refs": {"uz": "FOYDALANILGAN ADABIYOTLAR", "ru": "СПИСОК ЛИТЕРАТУРЫ", "en": "REFERENCES"},
    "ministry": {"uz": "O'ZBEKISTON RESPUBLIKASI OLIY TA'LIM, FAN VA INNOVATSIYALAR VAZIRLIGI",
                 "ru": "МИНИСТЕРСТВО ВЫСШЕГО ОБРАЗОВАНИЯ, НАУКИ И ИННОВАЦИЙ РЕСПУБЛИКИ УЗБЕКИСТАН",
                 "en": "MINISTRY OF HIGHER EDUCATION, SCIENCE AND INNOVATION OF THE REPUBLIC OF UZBEKISTAN"},
    "univ": {"uz": "______________________ UNIVERSITETI", "ru": "______________________ УНИВЕРСИТЕТ",
             "en": "______________________ UNIVERSITY"},
    "subject": {"uz": "Fan", "ru": "Предмет", "en": "Subject"},
    "topic": {"uz": "Mavzu", "ru": "Тема", "en": "Topic"},
    "did": {"uz": "Bajardi", "ru": "Выполнил(а)", "en": "Prepared by"},
    "checked": {"uz": "Tekshirdi", "ru": "Проверил(а)", "en": "Checked by"},
    "city": {"uz": "Toshkent", "ru": "Ташкент", "en": "Tashkent"},
    "key": {"uz": "JAVOBLAR KALITI", "ru": "КЛЮЧ ОТВЕТОВ", "en": "ANSWER KEY"},
    "annot": {"uz": "Annotatsiya", "ru": "Аннотация", "en": "Abstract"},
    "keywords": {"uz": "Kalit so'zlar", "ru": "Ключевые слова", "en": "Keywords"},
    "author": {"uz": "Muallif: ______________", "ru": "Автор: ______________", "en": "Author: ______________"},
}

_CYR = [("sh", "ш"), ("ch", "ч"), ("o'", "ў"), ("g'", "ғ"), ("o‘", "ў"), ("g‘", "ғ"), ("yo", "ё"), ("yu", "ю"),
        ("ya", "я"), ("ye", "е"), ("ts", "ц"), ("a", "а"), ("b", "б"), ("d", "д"), ("e", "е"), ("f", "ф"), ("g", "г"),
        ("h", "ҳ"), ("i", "и"), ("j", "ж"), ("k", "к"), ("l", "л"), ("m", "м"), ("n", "н"), ("o", "о"), ("p", "п"),
        ("q", "қ"), ("r", "р"), ("s", "с"), ("t", "т"), ("u", "у"), ("v", "в"), ("x", "х"), ("y", "й"), ("z", "з"),
        ("'", "ъ"), ("ʼ", "ъ")]


def to_cyr(s: str) -> str:
    out, i, low = [], 0, s.lower()
    while i < len(s):
        for lat, cyr in _CYR:
            if low.startswith(lat, i):
                up = s[i].isupper()
                out.append(cyr.upper() if up else cyr)
                i += len(lat)
                break
        else:
            out.append(s[i])
            i += 1
    return "".join(out)


def lbl(key: str, wlang: str, table=L) -> str:
    base = LBL_BASE.get(wlang, "en")
    s = table[key][base]
    return to_cyr(s) if wlang == "uz_cyr" else s


# ------------------------------------------------------------------ LLM
LEAK = re.compile(r"^\s*(\*\*)?(thinking process|the user (asks|wants|is asking)|we need to|let me |okay,|alright,|analy[sz]e the request)", re.I)
ENG_THINK = re.compile(r"(the user|check spelling|\(correct\)|i need to|i should|let's |draft:|word count)", re.I)
MODELS = [m.strip() for m in AI_MODEL.split(",") if m.strip()] or ["auto"]
if OPENAI_API_KEY:  # pullik, lekin ishonchli — birinchi navbatda
    MODELS.insert(0, "openai:" + OPENAI_TEXT_MODEL)


async def _call(model: str, msgs, max_tokens, temperature, min_len: int = 1) -> str:
    timeout = aiohttp.ClientTimeout(total=240)
    async with aiohttp.ClientSession(timeout=timeout) as s:
        base, k, name = AI_BASE_URL, AI_API_KEY, model
        if model.startswith("openai:"):
            base, k, name = "https://api.openai.com/v1", OPENAI_API_KEY, model[7:]
        async with s.post(f"{base}/chat/completions", headers={"Authorization": f"Bearer {k}"},
                          json={"model": name, "messages": msgs, "max_tokens": max_tokens,
                                "temperature": temperature}) as r:
            data = await r.json(content_type=None)
            if r.status != 200:
                raise RuntimeError(f"{model} {r.status}: {str(data)[:150]}")
            text = data["choices"][0]["message"].get("content") or ""
            text = re.sub(r"<think>.*?</think>", "", text, flags=re.S).strip()
            # O'ylaydigan modellar avval fikrlaydi — yakuniy javob <javob>...</javob> ichida keladi
            parts = [p.strip() for p in re.findall(r"<javob>(.*?)</javob>", text, flags=re.S)]
            if parts:
                text = max(parts, key=len)
            elif "<javob>" in text:
                text = text[text.rfind("<javob>") + len("<javob>"):].strip()
            if len(text) < min_len:
                raise RuntimeError(f"{model}: javob juda qisqa ({len(text)})")
            if LEAK.search(text) or len(ENG_THINK.findall(text)) >= 2:
                logging.getLogger("ai").warning("%s o'ylash jarayonini yozdi: %r", model, text[:150])
                raise RuntimeError(f"{model}: o'ylash jarayonini yozdi")
            return text


async def chat(prompt: str, system: str = "", max_tokens: int = 3000, temperature: float = 0.7,
               min_len: int = 1) -> str:
    """Modellarni navbat bilan sinaydi (AI_MODEL=model1,model2,...)."""
    system = (system + "\n\n" if system else "") + (
        "Yakuniy javobni FAQAT <javob> va </javob> teglari orasida yoz. Teglardan tashqarida izoh yozma.")
    msgs = [{"role": "system", "content": system}, {"role": "user", "content": prompt}]
    max_tokens = min(8000, max_tokens * 2)  # o'ylaydigan modellarga fikrlash uchun joy
    errors = []
    for attempt in range(6):  # bepul modellar limitga ursa — kutib qayta urinadi
        for model in MODELS:
            try:
                return await _call(model, msgs, max_tokens, temperature, min_len)
            except Exception as ex:
                errors.append(str(ex)[:120])
        await asyncio.sleep(15 * (attempt + 1))
    raise RuntimeError("AI javob bermadi: " + " | ".join(errors[-4:]))


async def chat_json(prompt: str, system: str = "", max_tokens: int = 3000):
    for _ in range(3):
        raw = await chat(prompt + "\n\nFaqat toza JSON qaytar, boshqa hech narsa yozma.", system, max_tokens, 0.5)
        raw = re.sub(r"^```(?:json)?|```$", "", raw.strip(), flags=re.M).strip()
        m = re.search(r"[\[{].*[\]}]", raw, re.S)
        if m:
            try:
                return json.loads(m.group(0))
            except json.JSONDecodeError:
                pass
    raise RuntimeError("AI JSON qaytarmadi")


def clean(text: str) -> list[str]:
    """Markdown belgilarini olib tashlab, paragraflarga ajratadi."""
    paras = []
    for line in text.splitlines():
        line = re.sub(r"^#+\s*", "", line.strip())
        line = re.sub(r"\*\*|__|`", "", line)
        line = re.sub(r"^[*\-•]\s+", "– ", line)
        if line:
            paras.append(line)
    return paras


SYSTEM = ("Sen tajribali akademik muallifsan. Matnni ilmiy-uslubda, mantiqiy, takrorlarsiz, aniq faktlar bilan yozasan. "
          "Markdown belgilarini (#, **, jadval) ishlatma, faqat oddiy paragraflar yoz. Sarlavhani qaytarma.")


# ------------------------------------------------------------------ DOCX
def _base_doc() -> Document:
    doc = Document()
    sec = doc.sections[0]
    sec.page_height, sec.page_width = Cm(29.7), Cm(21)
    sec.left_margin, sec.right_margin = Cm(3), Cm(1.5)
    sec.top_margin, sec.bottom_margin = Cm(2), Cm(2)
    st = doc.styles["Normal"]
    st.font.name = "Times New Roman"
    st.font.size = Pt(14)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    pf = st.paragraph_format
    pf.line_spacing = 1.5
    pf.space_after = Pt(0)
    pf.first_line_indent = Cm(1.25)
    pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    return doc


def _page_numbers(section):
    p = section.footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.first_line_indent = Cm(0)
    run = p.add_run()
    for tag, text in (("begin", None), (None, "PAGE"), ("end", None)):
        if tag:
            el = OxmlElement("w:fldChar")
            el.set(qn("w:fldCharType"), tag)
        else:
            el = OxmlElement("w:instrText")
            el.set(qn("xml:space"), "preserve")
            el.text = text
        run._r.append(el)


def _center(doc, text, bold=False, size=14, space_after=0, caps=False):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.first_line_indent = Cm(0)
    p.paragraph_format.space_after = Pt(space_after)
    r = p.add_run(text.upper() if caps else text)
    r.bold = bold
    r.font.size = Pt(size)
    return p


def _heading(doc, text, level=1):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER if level == 1 else WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.first_line_indent = Cm(0) if level == 1 else Cm(1.25)
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text.upper() if level == 1 else text)
    r.bold = True
    return p


def _page_break(doc):
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)


def _title_page(doc, o, wl):
    _center(doc, lbl("ministry", wl), bold=True, space_after=6)
    _center(doc, lbl("univ", wl), bold=True)
    for _ in range(5):
        doc.add_paragraph()
    _center(doc, lbl(o["service"], wl, KIND_TITLE), bold=True, size=24, space_after=12)
    _center(doc, f"{lbl('subject', wl)}: {o['subject']}", size=14, space_after=6)
    _center(doc, f"{lbl('topic', wl)}: «{o['topic']}»", bold=True, size=16)
    for _ in range(6):
        doc.add_paragraph()
    for k in ("did", "checked"):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        p.paragraph_format.first_line_indent = Cm(0)
        p.add_run(f"{lbl(k, wl)}: ____________________")
    for _ in range(4):
        doc.add_paragraph()
    _center(doc, f"{lbl('city', wl)} – {dt.date.today().year}", bold=True)
    _page_break(doc)


def chap_word(wl: str) -> str:
    return {"uz_lat": "BOB", "kaa": "BAP", "uz_cyr": "БОБ", "ru": "ГЛАВА", "kk": "ТАРАУ", "ky": "ГЛАВА",
            "tg": "БОБ"}.get(wl, "CHAPTER")


def _paragraphs(doc, text):
    for para in clean(text):
        doc.add_paragraph(para)


async def _outline(o, wl, n_chapters, n_sub) -> list[dict]:
    prompt = (f"«{o['topic']}» mavzusida ({o['subject']} fani) {SERVICES[o['service']]['name']['uz']} uchun reja tuz. "
              f"Reja {LANG_PROMPT[wl]} bo'lsin. {n_chapters} ta bob, har bobda {n_sub} ta paragraf. "
              "Kirish, xulosa va adabiyotlarni qo'shma. Bob va paragraf raqamlarini yozma.\n"
              f"Qo'shimcha talablar: {o['requirements'] or 'yo`q'}\n"
              'Format: [{"title": "Bob nomi", "sections": ["paragraf nomi", "..."]}]')
    data = await chat_json(prompt, SYSTEM)
    if isinstance(data, dict):
        data = next((v for v in data.values() if isinstance(v, list)), [])
    out = []
    for ch in data[:n_chapters]:
        secs = [str(s) for s in (ch.get("sections") or [])][:n_sub] or [ch.get("title", "")]
        out.append({"title": str(ch.get("title", "")), "sections": secs})
    if not out:
        raise RuntimeError("reja bo'sh")
    return out


async def _write(o, wl, what: str, words: int, context: str = "") -> str:
    prompt = (f"Mavzu: «{o['topic']}» ({o['subject']}).\n{context}\n"
              f"Quyidagi qismni yoz: {what}.\nHajmi taxminan {words} so'z. Matn {LANG_PROMPT[wl]} bo'lsin.\n"
              f"Talablar: {o['requirements'] or 'yo`q'}")
    return await chat(prompt, SYSTEM, max_tokens=min(4000, int(words * 2.6) + 400), min_len=int(words * 7 * 0.4))


async def make_report_docx(o: dict) -> bytes:
    """Referat, kurs ishi, mustaqil ish, diplom, amaliyot hisoboti."""
    wl = o["wlang"] or "uz_lat"
    total = max(3, o["volume"] - 2) * WORDS_PER_PAGE  # titul + mundarija
    n_ch = 2 if o["volume"] <= 15 else 3
    n_sub = 2 if o["volume"] <= 20 else 3
    plan = await _outline(o, wl, n_ch, n_sub)
    plan_txt = "\n".join(f"{i}. {c['title']}: " + "; ".join(c["sections"]) for i, c in enumerate(plan, 1))
    n_secs = sum(len(c["sections"]) for c in plan)
    intro_w, concl_w = int(total * 0.1), int(total * 0.08)
    sec_w = max(250, (total - intro_w - concl_w) // n_secs)

    doc = _base_doc()
    _title_page(doc, o, wl)
    # mundarija
    _heading(doc, lbl("contents", wl))
    toc = [lbl("intro", wl)]
    for i, ch in enumerate(plan, 1):
        toc.append(f"{i}-{chap_word(wl)}. {ch['title']}")
        toc += [f"      {i}.{j}. {s}" for j, s in enumerate(ch["sections"], 1)]
    toc += [lbl("concl", wl), lbl("refs", wl)]
    for line in toc:
        p = doc.add_paragraph(line)
        p.paragraph_format.first_line_indent = Cm(0)
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    _page_break(doc)

    ctx = f"Ishning rejasi:\n{plan_txt}"
    _heading(doc, lbl("intro", wl))
    _paragraphs(doc, await _write(o, wl, "KIRISH: mavzuning dolzarbligi, maqsad va vazifalar, o'rganilganlik darajasi, "
                                         "tadqiqot obyekti va predmeti, ish tuzilishi", intro_w, ctx))
    _page_break(doc)
    for i, ch in enumerate(plan, 1):
        bob = chap_word(wl)
        _heading(doc, f"{i}-{bob}. {ch['title']}")
        for j, s in enumerate(ch["sections"], 1):
            _heading(doc, f"{i}.{j}. {s}", level=2)
            _paragraphs(doc, await _write(o, wl, f"{i}.{j}-paragraf «{s}» ({ch['title']} bobi). Nazariy asoslar, "
                                                 "misollar, tahlil va qisqa xulosa bilan", sec_w, ctx))
        _page_break(doc)
    _heading(doc, lbl("concl", wl))
    _paragraphs(doc, await _write(o, wl, "XULOSA: ishda olingan asosiy natijalar va takliflar", concl_w, ctx))
    _page_break(doc)
    _heading(doc, lbl("refs", wl))
    refs = await chat(f"«{o['topic']}» ({o['subject']}) mavzusi bo'yicha 10–15 ta foydalanilgan adabiyot ro'yxati: "
                      "O'zbekiston qonunlari va Prezident farmonlari (agar mavzuga tegishli bo'lsa), darsliklar, "
                      "monografiyalar, maqolalar va ishonchli internet saytlari. FAQAT haqiqatda mavjud, taniqli "
                      "manbalarni yoz, o'ylab topma. Har birini yangi qatordan, raqamlab, GOST uslubida yoz.", SYSTEM, 1500, 0.3)
    for line in clean(refs):
        p = doc.add_paragraph(line)
        p.paragraph_format.first_line_indent = Cm(0)
    _page_numbers(doc.sections[0])
    return _save(doc)


async def make_article_docx(o: dict) -> bytes:
    """Maqola va tezis: annotatsiya, kalit so'zlar, IMRAD tuzilishi."""
    wl = o["wlang"] or "uz_lat"
    total = o["volume"] * WORDS_PER_PAGE
    doc = _base_doc()
    _center(doc, o["topic"], bold=True, size=14, caps=True, space_after=6)
    _center(doc, lbl("author", wl), space_after=12)
    meta = await chat_json(f"«{o['topic']}» ({o['subject']}) maqolasi uchun {LANG_PROMPT[wl]} annotatsiya (60–90 so'z) "
                           'va 5–7 kalit so\'z. Format: {"annotation": "...", "keywords": ["..."]}', SYSTEM, 800)
    p = doc.add_paragraph()
    p.add_run(f"{lbl('annot', wl)}: ").bold = True
    p.add_run(str(meta.get("annotation", ""))).italic = True
    p = doc.add_paragraph()
    p.add_run(f"{lbl('keywords', wl)}: ").bold = True
    p.add_run(", ".join(map(str, meta.get("keywords", [])))).italic = True
    parts = ["Kirish (muammoning dolzarbligi)", "Tadqiqot metodlari", "Natijalar va tahlil", "Xulosa"] \
        if o["service"] == "maqola" else ["Muammoning qo'yilishi", "Asosiy qism", "Xulosa"]
    for part in parts:
        _paragraphs(doc, await _write(o, wl, f"maqolaning «{part}» qismi (sarlavhasiz, uzluksiz matn)",
                                      total // (len(parts) + 1)))
    _heading(doc, lbl("refs", wl))
    refs = await chat(f"«{o['topic']}» mavzusi bo'yicha 5–8 ta haqiqatda mavjud manba ro'yxati, raqamlab, GOST uslubida. "
                      "O'ylab topilgan manba yozma.", SYSTEM, 800, 0.3)
    for line in clean(refs):
        p = doc.add_paragraph(line)
        p.paragraph_format.first_line_indent = Cm(0)
    _page_numbers(doc.sections[0])
    return _save(doc)


async def make_lesson_docx(o: dict) -> bytes:
    wl = o["wlang"] or "uz_lat"
    doc = _base_doc()
    _center(doc, lbl("dars", wl, KIND_TITLE), bold=True, size=16, space_after=6)
    _center(doc, f"{lbl('subject', wl)}: {o['subject']}", space_after=0)
    _center(doc, f"{lbl('topic', wl)}: «{o['topic']}»", bold=True, space_after=12)
    data = await chat_json(
        f"«{o['topic']}» ({o['subject']}) mavzusida 80 daqiqalik dars ishlanmasi tuz, {LANG_PROMPT[wl]}. "
        f"Talablar: {o['requirements'] or 'yo`q'}\n"
        'Format: {"info": [["Darsning maqsadi", "..."], ["Ta\'limiy vazifa", "..."], ["Tarbiyaviy vazifa", "..."], '
        '["Rivojlantiruvchi vazifa", "..."], ["Dars turi", "..."], ["Dars metodlari", "..."], ["Jihozlar", "..."]], '
        '"stages": [{"name": "Tashkiliy qism", "minutes": 5, "teacher": "o\'qituvchi faoliyati", "students": "o\'quvchilar faoliyati"}], '
        '"content": "yangi mavzu bayoni, 400-600 so\'z", "homework": "..."} '
        "(info sarlavhalari ham tanlangan tilda bo'lsin)", SYSTEM, 4000)
    tbl = doc.add_table(rows=0, cols=2)
    tbl.style = "Table Grid"
    for k, v in data.get("info", []):
        r = tbl.add_row().cells
        r[0].text, r[1].text = str(k), str(v)
        r[0].paragraphs[0].runs[0].bold = True
    doc.add_paragraph()
    stages = data.get("stages", [])
    if stages:
        hdr = {"uz_lat": ["Bosqich", "Vaqt", "O'qituvchi", "O'quvchilar"],
               "uz_cyr": ["Босқич", "Вақт", "Ўқитувчи", "Ўқувчилар"],
               "ru": ["Этап", "Время", "Учитель", "Ученики"], "en": ["Stage", "Time", "Teacher", "Students"]
               }.get(wl) or (["Этап", "Время", "Учитель", "Ученики"] if LBL_BASE.get(wl) == "ru" else ["Stage", "Time", "Teacher", "Students"])
        tb = doc.add_table(rows=1, cols=4)
        tb.style = "Table Grid"
        for i, h in enumerate(hdr):
            tb.rows[0].cells[i].text = h
            tb.rows[0].cells[i].paragraphs[0].runs[0].bold = True
        for s in stages:
            c = tb.add_row().cells
            c[0].text, c[1].text = str(s.get("name", "")), f"{s.get('minutes', '')}'"
            c[2].text, c[3].text = str(s.get("teacher", "")), str(s.get("students", ""))
        for row in tb.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    p.paragraph_format.first_line_indent = Cm(0)
                    p.paragraph_format.line_spacing = 1.0
                    for r in p.runs:
                        r.font.size = Pt(12)
    doc.add_paragraph()
    _paragraphs(doc, str(data.get("content", "")))
    if data.get("homework"):
        p = doc.add_paragraph()
        hw = {"uz_lat": "Uyga vazifa", "uz_cyr": "Уйга вазифа", "ru": "Домашнее задание", "en": "Homework"}.get(wl, "Homework")
        p.add_run(f"{hw}: ").bold = True
        p.add_run(str(data["homework"]))
    return _save(doc)


async def make_test_docx(o: dict) -> bytes:
    wl = o["wlang"] or "uz_lat"
    n = o["volume"]
    qs: list[dict] = []
    while len(qs) < n:
        k = min(15, n - len(qs))
        seen = "; ".join(q["q"][:60] for q in qs[-30:])
        data = await chat_json(
            f"«{o['topic']}» ({o['subject']}) bo'yicha {k} ta test savoli tuz, {LANG_PROMPT[wl]}. Har birida 4 ta "
            f"variant, faqat bittasi to'g'ri; to'g'ri javob o'rni har xil bo'lsin. Takrorlanmasin: {seen or '-'}. "
            f"Talablar: {o['requirements'] or 'yo`q'}\n"
            'Format: [{"q": "savol", "options": ["A variant", "B", "C", "D"], "answer": 0}]', SYSTEM, 4000)
        if isinstance(data, dict):
            data = next((v for v in data.values() if isinstance(v, list)), [])
        good = [x for x in data if isinstance(x, dict) and x.get("q") and len(x.get("options", [])) >= 4]
        if not good:
            raise RuntimeError("test savollari olinmadi")
        qs += good[:k]
    doc = _base_doc()
    doc.styles["Normal"].paragraph_format.first_line_indent = Cm(0)
    doc.styles["Normal"].paragraph_format.line_spacing = 1.15
    _center(doc, lbl("test", wl, KIND_TITLE), bold=True, size=16)
    _center(doc, f"{lbl('subject', wl)}: {o['subject']}  ·  {lbl('topic', wl)}: {o['topic']}", space_after=12)
    letters = "ABCD"
    key = []
    for i, q in enumerate(qs, 1):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(6)
        p.add_run(f"{i}. {re.sub(r'^\d+[.)]\s*', '', str(q['q']))}").bold = True
        for j, opt in enumerate(q["options"][:4]):
            opt = re.sub(r"^[A-Da-d][.)]\s*", "", str(opt))
            doc.add_paragraph(f"     {letters[j]}) {opt}")
        try:
            key.append(letters[int(q.get("answer", 0)) % 4])
        except (TypeError, ValueError):
            key.append(str(q.get("answer", "A"))[:1].upper())
    _page_break(doc)
    _heading(doc, lbl("key", wl))
    cols = 5
    rows = (len(key) + cols - 1) // cols
    tb = doc.add_table(rows=rows, cols=cols)
    tb.style = "Table Grid"
    for idx, a in enumerate(key):
        tb.cell(idx % rows, idx // rows).text = f"{idx + 1} – {a}"
    return _save(doc)


async def make_essay_docx(o: dict) -> bytes:
    """Esse (insho): sarlavha, muallif, uzluksiz matn — kirish, asosiy fikrlar, xulosa."""
    wl = o["wlang"] or "uz_lat"
    total = o["volume"] * WORDS_PER_PAGE
    doc = _base_doc()
    _center(doc, lbl("esse", wl, KIND_TITLE), bold=True, size=16, space_after=6)
    _center(doc, f"«{o['topic']}»", bold=True, size=14, space_after=6)
    _center(doc, lbl("author", wl), space_after=12)
    parts = [("kirish: mavzuga qiziqarli kirish va asosiy g'oya (tezis)", 0.18),
             ("asosiy qism: 2–3 ta dalil, har biri misol bilan, muallifning shaxsiy fikri", 0.62),
             ("xulosa: fikrlarni umumlashtirish va yakuniy mulohaza", 0.2)]
    for what, share in parts:
        _paragraphs(doc, await _write(o, wl, f"essening {what} (sarlavhasiz, jonli publitsistik uslubda)",
                                      max(120, int(total * share))))
    _page_numbers(doc.sections[0])
    return _save(doc)


async def make_case_docx(o: dict) -> bytes:
    """Keys (case study): vaziyat, savollar, tahlil va yechim."""
    wl = o["wlang"] or "uz_lat"
    total = o["volume"] * WORDS_PER_PAGE
    doc = _base_doc()
    _center(doc, lbl("keys", wl, KIND_TITLE), bold=True, size=16, space_after=6)
    _center(doc, f"{lbl('subject', wl)}: {o['subject']}", space_after=0)
    _center(doc, f"{lbl('topic', wl)}: «{o['topic']}»", bold=True, space_after=12)
    names = {"uz": ["Vaziyat tavsifi", "Muammo va savollar", "Tahlil", "Yechim va tavsiyalar", "Xulosa"],
             "ru": ["Описание ситуации", "Проблема и вопросы", "Анализ", "Решение и рекомендации", "Вывод"],
             "en": ["Case description", "Problem and questions", "Analysis", "Solution and recommendations", "Conclusion"]}
    heads = names[LBL_BASE.get(wl, "en")]
    if wl == "uz_cyr":
        heads = [to_cyr(h) for h in heads]
    shares = [0.25, 0.12, 0.28, 0.25, 0.1]
    what = ["real hayotga yaqin aniq vaziyat (tashkilot, shaxslar, raqamlar bilan)",
            "asosiy muammo va 4–5 ta muhokama savoli (raqamlangan ro'yxat)",
            "vaziyatning tahlili: sabablar, omillar, nazariy asoslar",
            "muammoni hal qilish yo'llari va amaliy tavsiyalar",
            "qisqa xulosa"]
    for h, w, sh in zip(heads, what, shares):
        _heading(doc, h, level=2)
        _paragraphs(doc, await _write(o, wl, f"keysning «{h}» qismi: {w}", max(80, int(total * sh))))
    _page_numbers(doc.sections[0])
    return _save(doc)


async def make_glossary_docx(o: dict) -> bytes:
    wl = o["wlang"] or "uz_lat"
    n = o["volume"]
    items: list[dict] = []
    while len(items) < n:
        k = min(30, n - len(items))
        seen = ", ".join(i["term"] for i in items)
        data = await chat_json(
            f"«{o['topic']}» ({o['subject']}) bo'yicha glossariy uchun {k} ta muhim atama va ularning aniq ilmiy "
            f"ta'rifi (har biri 15–35 so'z), {LANG_PROMPT[wl]}. Takrorlanmasin: {seen or '-'}. "
            f"Talablar: {o['requirements'] or 'yo`q'}\n"
            'Format: [{"term": "atama", "def": "ta\'rif"}]', SYSTEM, 4000)
        if isinstance(data, dict):
            data = next((v for v in data.values() if isinstance(v, list)), [])
        good = [{"term": str(x["term"]).strip(), "def": str(x.get("def") or x.get("definition") or "").strip()}
                for x in data if isinstance(x, dict) and x.get("term")]
        good = [g for g in good if g["term"].lower() not in {i["term"].lower() for i in items}]
        if not good:
            raise RuntimeError("glossariy olinmadi")
        items += good[:k]
    items.sort(key=lambda x: x["term"].lower())
    doc = _base_doc()
    _center(doc, lbl("glossariy", wl, KIND_TITLE), bold=True, size=16, space_after=6)
    _center(doc, f"{lbl('subject', wl)}: {o['subject']}  ·  {lbl('topic', wl)}: «{o['topic']}»", space_after=12)
    tb = doc.add_table(rows=1, cols=3)
    tb.style = "Table Grid"
    hdr = {"uz": ["№", "Atama", "Ta'rifi"], "ru": ["№", "Термин", "Определение"], "en": ["№", "Term", "Definition"]}
    for i, h in enumerate(hdr[LBL_BASE.get(wl, "en")]):
        tb.rows[0].cells[i].text = to_cyr(h) if wl == "uz_cyr" else h
        tb.rows[0].cells[i].paragraphs[0].runs[0].bold = True
    for i, it in enumerate(items, 1):
        c = tb.add_row().cells
        c[0].text, c[1].text, c[2].text = str(i), it["term"], it["def"]
        c[1].paragraphs[0].runs[0].bold = True
    for row in tb.rows:
        row.cells[0].width, row.cells[1].width, row.cells[2].width = Cm(1.2), Cm(4.5), Cm(10.8)
        for cell in row.cells:
            for p in cell.paragraphs:
                p.paragraph_format.first_line_indent = Cm(0)
                p.paragraph_format.line_spacing = 1.0
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                for r in p.runs:
                    r.font.size = Pt(12)
    _page_numbers(doc.sections[0])
    return _save(doc)


# ---------------- krossvord ----------------
def _letters(w: str) -> str:
    return "".join(ch for ch in w.upper() if ch.isalpha())


def build_crossword(words: list[tuple[str, str]], size: int = 41):
    """Ochko'z joylashtirish. words: [(SO'Z, savol)]. Natija: (grid, joylashganlar)."""
    words = sorted(((_letters(w), c) for w, c in words if 3 <= len(_letters(w)) <= 14), key=lambda x: -len(x[0]))
    grid: dict[tuple[int, int], str] = {}
    placed = []

    def can(w, r, c, d):
        dr, dc = (0, 1) if d == "a" else (1, 0)
        if grid.get((r - dr, c - dc)) or grid.get((r + dr * len(w), c + dc * len(w))):
            return -1
        cross = 0
        for i, ch in enumerate(w):
            rr, cc = r + dr * i, c + dc * i
            g = grid.get((rr, cc))
            if g:
                if g != ch:
                    return -1
                cross += 1
            else:  # yonidagi kataklar bo'sh bo'lishi kerak
                if grid.get((rr + dc, cc + dr)) or grid.get((rr - dc, cc - dr)):
                    return -1
        return cross

    for w, clue in words:
        if w in {p["w"] for p in placed}:
            continue
        if not placed:
            r, c, d = size // 2, size // 2 - len(w) // 2, "a"
            best = (1, r, c, d)
        else:
            best = None
            for (gr, gc), ch in list(grid.items()):
                for i, wc in enumerate(w):
                    if wc != ch:
                        continue
                    for d in ("a", "d"):
                        r, c = (gr, gc - i) if d == "a" else (gr - i, gc)
                        k = can(w, r, c, d)
                        if k > 0 and (best is None or k > best[0]):
                            best = (k, r, c, d)
        if not best:
            continue
        _, r, c, d = best
        dr, dc = (0, 1) if d == "a" else (1, 0)
        for i, ch in enumerate(w):
            grid[(r + dr * i, c + dc * i)] = ch
        placed.append({"w": w, "clue": clue, "r": r, "c": c, "d": d})
    if not grid:
        raise RuntimeError("krossvord tuzilmadi")
    r0 = min(r for r, _ in grid)
    c0 = min(c for _, c in grid)
    grid = {(r - r0, c - c0): ch for (r, c), ch in grid.items()}
    for p in placed:
        p["r"] -= r0
        p["c"] -= c0
    # raqamlash: yuqoridan pastga, chapdan o'ngga
    starts = sorted({(p["r"], p["c"]) for p in placed})
    num = {rc: i for i, rc in enumerate(starts, 1)}
    for p in placed:
        p["n"] = num[(p["r"], p["c"])]
    return grid, placed, num


def _cell_border(cell, on: bool):
    tcPr = cell._tc.get_or_add_tcPr()
    borders = OxmlElement("w:tcBorders")
    for side in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{side}")
        el.set(qn("w:val"), "single" if on else "nil")
        if on:
            el.set(qn("w:sz"), "8")
            el.set(qn("w:color"), "000000")
        borders.append(el)
    tcPr.append(borders)


def _grid_table(doc, grid, num, show_letters: bool):
    rows = max(r for r, _ in grid) + 1
    cols = max(c for _, c in grid) + 1
    side = min(0.8, 16.0 / cols)
    tb = doc.add_table(rows=rows, cols=cols)
    tb.autofit = False
    tb.alignment = WD_TABLE_ALIGNMENT.CENTER
    for r in range(rows):
        tr = tb.rows[r]._tr
        trPr = tr.get_or_add_trPr()
        h = OxmlElement("w:trHeight")
        h.set(qn("w:val"), str(int(side * 567)))
        h.set(qn("w:hRule"), "exact")
        trPr.append(h)
        for c in range(cols):
            cell = tb.cell(r, c)
            cell.width = Cm(side)
            ch = grid.get((r, c))
            _cell_border(cell, bool(ch))
            p = cell.paragraphs[0]
            p.paragraph_format.first_line_indent = Cm(0)
            p.paragraph_format.line_spacing = 1.0
            if not ch:
                continue
            if (r, c) in num:
                rn = p.add_run(str(num[(r, c)]) + (" " if show_letters else ""))
                rn.font.size = Pt(6)
                rn.font.superscript = True
            if show_letters:
                rl = p.add_run(ch)
                rl.bold = True
                rl.font.size = Pt(10)
    return tb


async def make_crossword_docx(o: dict) -> bytes:
    wl = o["wlang"] or "uz_lat"
    n = o["volume"]
    pool: list[tuple[str, str]] = []
    placed = []
    grid = num = None
    for _ in range(3):
        data = await chat_json(
            f"«{o['topic']}» ({o['subject']}) mavzusida krossvord uchun {n + 8} ta javob so'z va savol tuz, "
            f"{LANG_PROMPT[wl]}. Javob — BITTA so'z, 4–12 harf, bo'shliqsiz, raqamsiz, tutuq belgisisiz bo'lsin; "
            f"savol aniq va qisqa (5–15 so'z). Talablar: {o['requirements'] or 'yo`q'}\n"
            'Format: [{"answer": "so\'z", "clue": "savol"}]', SYSTEM, 3000)
        if isinstance(data, dict):
            data = next((v for v in data.values() if isinstance(v, list)), [])
        pool += [(str(x["answer"]), str(x.get("clue", ""))) for x in data if isinstance(x, dict) and x.get("answer")]
        grid, placed, num = build_crossword(pool)
        if len(placed) >= n:
            break
    placed = sorted(placed, key=lambda p: p["n"])
    doc = _base_doc()
    doc.styles["Normal"].paragraph_format.first_line_indent = Cm(0)
    doc.styles["Normal"].paragraph_format.line_spacing = 1.15
    _center(doc, lbl("krossvord", wl, KIND_TITLE), bold=True, size=16, space_after=4)
    _center(doc, f"{lbl('subject', wl)}: {o['subject']}  ·  {lbl('topic', wl)}: «{o['topic']}»", size=12, space_after=10)
    _grid_table(doc, grid, num, show_letters=False)
    hd = {"uz": ("Gorizontal bo'yicha", "Vertikal bo'yicha"), "ru": ("По горизонтали", "По вертикали"),
          "en": ("Across", "Down")}[LBL_BASE.get(wl, "en")]
    if wl == "uz_cyr":
        hd = tuple(to_cyr(x) for x in hd)
    for title, d in zip(hd, ("a", "d")):
        _heading(doc, title, level=2)
        for p in placed:
            if p["d"] == d:
                doc.add_paragraph(f"{p['n']}. {p['clue']} ({len(p['w'])})")
    _page_break(doc)
    _heading(doc, lbl("key", wl))
    _grid_table(doc, grid, num, show_letters=True)
    doc.add_paragraph()
    for title, d in zip(hd, ("a", "d")):
        doc.add_paragraph(f"{title}: " + "; ".join(f"{p['n']}. {p['w']}" for p in placed if p["d"] == d))
    return _save(doc)


def _save(doc) -> bytes:
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


# ------------------------------------------------------------------ PPTX
PALETTES = [
    ("1E3A8A", "3B82F6", "F1F5F9"),  # ko'k
    ("064E3B", "10B981", "F0FDF4"),  # yashil
    ("4C1D95", "8B5CF6", "F5F3FF"),  # binafsha
    ("7C2D12", "F97316", "FFF7ED"),  # to'q sariq
    ("0F172A", "06B6D4", "F8FAFC"),  # qora-moviy
]


def _rgb(h):
    return PRGB.from_string(h)


async def _slide_images(o: dict, slides: list[dict]) -> dict[int, bytes]:
    """Titul va har ~3-slayd uchun ChatGPT rasmi (soni OPENAI_SLIDE_IMAGES, standart 4)."""
    import os
    limit = int(os.getenv("OPENAI_SLIDE_IMAGES", "4"))
    if not OPENAI_API_KEY or limit <= 0:
        return {}
    idx = [0] + list(range(2, len(slides) + 1, 3))  # 0 = titul
    idx = idx[:limit]

    async def one(i):
        title = o["topic"] if i == 0 else slides[i - 1]["title"]
        prompt = (f"Photorealistic, high-quality educational illustration for a presentation slide titled "
                  f"'{title}' (overall topic: '{o['topic']}', subject: {o.get('subject') or ''}). "
                  "No text, no letters, no watermarks. Landscape composition.")
        try:
            return i, await openai_image(prompt, "1536x1024")
        except Exception as ex:
            logging.getLogger("ai").warning("slayd rasmi chizilmadi: %s", ex)
            return i, None

    res = await asyncio.gather(*[one(i) for i in idx])
    return {i: b for i, b in res if b}


async def make_pptx(o: dict, with_images: bool = False) -> bytes:
    wl = o["wlang"] or "uz_lat"
    n = o["volume"]
    slides: list[dict] = []
    while len(slides) < n - 1:
        k = min(12, n - 1 - len(slides))
        done = "; ".join(s["title"] for s in slides)
        data = await chat_json(
            f"«{o['topic']}» ({o['subject']}) mavzusida taqdimot uchun {k} ta slayd matni tuz, {LANG_PROMPT[wl]}. "
            f"{'Oldingi slaydlar: ' + done + '. Davom ettir.' if done else 'Birinchisi reja, oxirgisi xulosa bo`lsin.'} "
            f"Har slaydda 3–5 ta qisqa, mazmunli punkt (har biri 8–18 so'z). Talablar: {o['requirements'] or 'yo`q'}\n"
            'Format: [{"title": "...", "bullets": ["...", "..."]}]', SYSTEM, 4000)
        if isinstance(data, dict):
            data = next((v for v in data.values() if isinstance(v, list)), [])
        good = [s for s in data if isinstance(s, dict) and s.get("title")]
        if not good:
            raise RuntimeError("slaydlar olinmadi")
        slides += [{"title": str(s["title"]), "bullets": [str(b) for b in s.get("bullets", [])][:6]} for s in good[:k]]

    pics = await _slide_images(o, slides) if with_images else {}
    dark, accent, light = random.choice(PALETTES)
    prs = Presentation()
    prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
    W, H = prs.slide_width, prs.slide_height
    blank = prs.slide_layouts[6]

    def rect(sl, x, y, w, h, color, shape=MSO_SHAPE.RECTANGLE):
        s = sl.shapes.add_shape(shape, x, y, w, h)
        s.fill.solid()
        s.fill.fore_color.rgb = _rgb(color)
        s.line.fill.background()
        return s

    def text(sl, x, y, w, h, s, size, color, bold=False, align=PP_ALIGN.LEFT):
        tb = sl.shapes.add_textbox(x, y, w, h)
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.alignment = align
        r = p.add_run()
        r.text = s
        r.font.size, r.font.bold, r.font.name = PPt(size), bold, "Calibri"
        r.font.color.rgb = _rgb(color)
        return tf

    # titul slayd
    sl = prs.slides.add_slide(blank)
    rect(sl, 0, 0, W, H, dark)
    rect(sl, 0, int(H * 0.62), W, Inches(0.12), accent)
    rect(sl, Inches(10.6), Inches(-1.2), Inches(4), Inches(4), accent, MSO_SHAPE.OVAL)
    if 0 in pics:  # titulda o'ng tomonda katta rasm
        pic = sl.shapes.add_picture(io.BytesIO(pics[0]), Inches(7.0), 0, height=H)
        box = W - Inches(7.0)
        if pic.width > box:  # o'rtasidan qirqib, slaydga sig'diramiz
            cut = (pic.width - box) / pic.width / 2
            pic.crop_left = pic.crop_right = cut
            pic.width = box
        rect(sl, Inches(7.0), 0, Inches(0.12), H, accent)
    text(sl, Inches(0.9), Inches(2.0), Inches(6.0 if 0 in pics else 10.5), Inches(2.4), o["topic"],
         34 if 0 in pics else 40, "FFFFFF", True)
    text(sl, Inches(0.9), Inches(5.0), Inches(11), Inches(0.6), o["subject"], 20, "E2E8F0")
    text(sl, Inches(0.9), Inches(5.7), Inches(11), Inches(0.6), lbl("did", wl) + ": ____________", 16, "CBD5E1")

    for i, s in enumerate(slides, 2):
        sl = prs.slides.add_slide(blank)
        rect(sl, 0, 0, W, H, light)
        rect(sl, 0, 0, W, Inches(1.25), dark)
        rect(sl, 0, Inches(1.25), W, Inches(0.07), accent)
        text(sl, Inches(0.6), Inches(0.22), Inches(12), Inches(0.9), s["title"], 30, "FFFFFF", True)
        bullets = s["bullets"] or [""]
        tw = Inches(11.5)
        if i - 1 in pics:  # o'ng yarmida rasm
            sl.shapes.add_picture(io.BytesIO(pics[i - 1]), Inches(7.35), Inches(1.75), width=Inches(5.4))
            tw = Inches(5.9)
        top = Inches(1.75)
        step = min(Inches(1.1), int((H - top - Inches(0.7)) / max(1, len(bullets))))
        size = 22 if len(bullets) <= 4 else 19
        for j, b in enumerate(bullets):
            y = top + j * step
            rect(sl, Inches(0.7), y + Inches(0.14), Inches(0.22), Inches(0.22), accent, MSO_SHAPE.OVAL)
            text(sl, Inches(1.15), y, tw, step, re.sub(r"^[-•*\d.)\s]+", "", b), size if tw == Inches(11.5) else min(size, 18), "1E293B")
        text(sl, W - Inches(1.2), H - Inches(0.6), Inches(0.9), Inches(0.4), str(i), 14, "64748B", align=PP_ALIGN.RIGHT)

    buf = io.BytesIO()
    prs.save(buf)
    return buf.getvalue()


# ------------------------------------------------------------------
def _safe_name(s: str) -> str:
    s = re.sub(r"[^\w\s-]", "", s, flags=re.U).strip()[:50]
    return re.sub(r"\s+", "_", s) or "ish"


async def openai_image(prompt: str, size: str = "1024x1024") -> bytes:
    """ChatGPT rasm modeli (OpenAI Images API)."""
    import base64
    if not OPENAI_API_KEY:
        raise RuntimeError("OPENAI_API_KEY yo'q")
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=300)) as s:
        async with s.post("https://api.openai.com/v1/images/generations",
                          headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
                          json={"model": OPENAI_IMAGE_MODEL, "prompt": prompt, "size": size, "n": 1}) as r:
            data = await r.json(content_type=None)
            if r.status != 200:
                raise RuntimeError(f"OpenAI rasm {r.status}: {str(data)[:200]}")
        d = data["data"][0]
        if d.get("b64_json"):
            return base64.b64decode(d["b64_json"])
        async with s.get(d["url"]) as f:
            return await f.read()


async def make_images(o: dict) -> tuple[bytes, str]:
    """ChatGPT (OpenAI Images) bilan rasm(lar). 1 ta — PNG, ko'p — ZIP."""
    import base64
    from .convert import make_zip
    if not OPENAI_API_KEY:
        raise RuntimeError("OPENAI_API_KEY yo'q")
    prompt = o["topic"] + (f". {o['requirements']}" if o.get("requirements") else "")
    out = []
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=300)) as s:
        for i in range(int(o["volume"])):
            async with s.post("https://api.openai.com/v1/images/generations",
                              headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
                              json={"model": OPENAI_IMAGE_MODEL, "prompt": prompt, "size": "1024x1024", "n": 1}) as r:
                data = await r.json(content_type=None)
                if r.status != 200:
                    raise RuntimeError(f"OpenAI rasm {r.status}: {str(data)[:200]}")
            d = data["data"][0]
            if d.get("b64_json"):
                out.append(base64.b64decode(d["b64_json"]))
            else:
                async with s.get(d["url"]) as f:
                    out.append(await f.read())
    if len(out) == 1:
        return out[0], "png"
    return make_zip([(f"rasm_{i}.png", b) for i, b in enumerate(out, 1)]), "zip"


async def generate_file(o: dict) -> tuple[str, bytes]:
    kind = SERVICES[o["service"]]["kind"]
    code = o["service"]
    from . import gamma
    if kind == "pptx" and gamma.enabled():
        try:
            data = await gamma.make_pptx(o)
            return f"{o['id']}_{_safe_name(o['topic'])}.pptx", data
        except Exception as ex:  # Gamma ishlamasa — ChatGPT, u ham bo'lmasa bepul modellar
            logging.getLogger("gamma").warning("Gamma xato, ChatGPT ga o'tildi: %s", ex)
    if kind == "pptx" and OPENAI_API_KEY:
        try:
            data = await make_pptx(o, with_images=True)
            return f"{o['id']}_{_safe_name(o['topic'])}.pptx", data
        except Exception as ex:
            logging.getLogger("ai").warning("ChatGPT taqdimot xato, bepul modellarga o'tildi: %s", ex)
    if kind == "image":
        data, ext = await make_images(o)
    elif kind == "pptx":
        data, ext = await make_pptx(o), "pptx"
    elif kind == "test":
        data, ext = await make_test_docx(o), "docx"
    elif code in ("maqola", "tezis"):
        data, ext = await make_article_docx(o), "docx"
    elif code == "dars":
        data, ext = await make_lesson_docx(o), "docx"
    elif code == "esse":
        data, ext = await make_essay_docx(o), "docx"
    elif code == "keys":
        data, ext = await make_case_docx(o), "docx"
    elif kind == "gloss":
        data, ext = await make_glossary_docx(o), "docx"
    elif kind == "cross":
        data, ext = await make_crossword_docx(o), "docx"
    elif kind == "docx":
        data, ext = await make_report_docx(o), "docx"
    else:
        raise RuntimeError("Bu xizmat uchun AI fayl yasamaydi")
    return f"{o['id']}_{_safe_name(o['topic'])}.{ext}", data
