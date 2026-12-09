"""Fayllarni PDF ga o'tkazish (MS Office orqali) va ZIP qilish."""
import asyncio
import io
import os
import tempfile
import threading
import zipfile

from PIL import Image

WORD_EXT = {".doc", ".docx", ".rtf", ".odt", ".txt", ".htm", ".html"}
PPT_EXT = {".ppt", ".pptx", ".odp", ".pps", ".ppsx"}
XLS_EXT = {".xls", ".xlsx", ".ods", ".csv"}
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".tif", ".tiff"}
SUPPORTED = WORD_EXT | PPT_EXT | XLS_EXT | IMG_EXT | {".pdf"}

_lock = threading.Lock()  # Office COM bir vaqtda bitta ish


def _office_pdf(src: str, dst: str, ext: str):
    import pythoncom
    import win32com.client as win32

    pythoncom.CoInitialize()
    try:
        if ext in WORD_EXT:
            app = win32.DispatchEx("Word.Application")
            app.Visible = False
            app.DisplayAlerts = 0
            try:
                doc = app.Documents.Open(src, ReadOnly=True, ConfirmConversions=False, AddToRecentFiles=False)
                doc.ExportAsFixedFormat(dst, 17)  # wdExportFormatPDF
                doc.Close(0)
            finally:
                app.Quit()
        elif ext in PPT_EXT:
            app = win32.DispatchEx("PowerPoint.Application")
            try:
                pres = app.Presentations.Open(src, ReadOnly=True, Untitled=False, WithWindow=False)
                pres.SaveAs(dst, 32)  # ppSaveAsPDF
                pres.Close()
            finally:
                app.Quit()
        else:
            app = win32.DispatchEx("Excel.Application")
            app.Visible = False
            app.DisplayAlerts = False
            try:
                wb = app.Workbooks.Open(src, ReadOnly=True)
                wb.ExportAsFixedFormat(0, dst)  # xlTypePDF
                wb.Close(False)
            finally:
                app.Quit()
    finally:
        pythoncom.CoUninitialize()


def _libreoffice_pdf(src: str, outdir: str):
    import shutil
    import subprocess
    exe = shutil.which("soffice") or shutil.which("libreoffice")
    if not exe:
        raise RuntimeError("LibreOffice o'rnatilmagan (apt install libreoffice-core)")
    # har chaqiruv uchun alohida profil — parallel ishlaganda qulf bo'lmasin
    profile = "file://" + os.path.join(outdir, "lo_profile")
    subprocess.run([exe, f"-env:UserInstallation={profile}", "--headless", "--convert-to", "pdf",
                    "--outdir", outdir, src], check=True, timeout=170,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def _images_pdf(images: list[bytes]) -> bytes:
    pics = []
    for b in images:
        im = Image.open(io.BytesIO(b))
        pics.append(im.convert("RGB"))
    buf = io.BytesIO()
    pics[0].save(buf, "PDF", save_all=True, append_images=pics[1:], resolution=150)
    return buf.getvalue()


def _to_pdf_sync(data: bytes, filename: str) -> bytes:
    ext = os.path.splitext(filename.lower())[1]
    if ext == ".pdf":
        return data
    if ext in IMG_EXT:
        return _images_pdf([data])
    if ext not in SUPPORTED:
        raise ValueError(f"format qo'llab-quvvatlanmaydi: {ext or '?'}")
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, "in" + ext)
        dst = os.path.join(tmp, "out.pdf")
        with open(src, "wb") as f:
            f.write(data)
        with _lock:
            if os.name == "nt":
                _office_pdf(src, dst, ext)
            else:  # Linux server: LibreOffice
                _libreoffice_pdf(src, tmp)
                dst = os.path.join(tmp, "in.pdf")
        with open(dst, "rb") as f:
            return f.read()


async def to_pdf(data: bytes, filename: str) -> bytes:
    return await asyncio.wait_for(asyncio.to_thread(_to_pdf_sync, data, filename), timeout=180)


async def images_to_pdf(images: list[bytes]) -> bytes:
    return await asyncio.to_thread(_images_pdf, images)


def make_zip(files: list[tuple[str, bytes]]) -> bytes:
    buf = io.BytesIO()
    used: set[str] = set()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in files:
            base, ext = os.path.splitext(name)
            n, i = name, 1
            while n in used:
                i += 1
                n = f"{base}_{i}{ext}"
            used.add(n)
            z.writestr(n, data)
    return buf.getvalue()


def pdf_name(filename: str) -> str:
    return os.path.splitext(filename)[0] + ".pdf"
