"""Taqdimotni Gamma (gamma.app) API orqali yasash.

.env: GAMMA_API_KEY=... (gamma.app/settings/api-keys). Ixtiyoriy:
  GAMMA_IMAGES=aiGenerated | webFreeToUse | pictographic | noImages   (rasm manbai)
  GAMMA_IMAGE_MODEL=gpt-image-2  (rasmlarni ChatGPT modeli chizadi; bo'sh — Gamma o'zi tanlaydi)
  GAMMA_THEME_ID=...  (GET /v1.0/themes dan)
"""
import asyncio
import logging
import os

import aiohttp

API = "https://public-api.gamma.app/v1.0"
log = logging.getLogger("gamma")

# Gamma textOptions.language kodlari
LANG = {"uz_lat": "uz", "uz_cyr": "uz", "kaa": "uz", "ru": "ru", "en": "en", "kk": "kk", "ky": "ky", "tg": "tg",
        "tk": "tk", "tr": "tr", "de": "de", "fr": "fr", "ar": "ar"}


def key() -> str:
    return os.getenv("GAMMA_API_KEY", "").strip()


def enabled() -> bool:
    from . import db
    return bool(key()) and not db.cfg("gamma_off", False)


async def make_pptx(o: dict) -> bytes:
    limit = int(os.getenv("GAMMA_MAX_CARDS", "10"))  # bepul tarif: 10 slayd
    if int(o["volume"]) > limit:
        raise RuntimeError(f"{o['volume']} slayd > Gamma tarif chegarasi {limit}")
    wl = o.get("wlang") or "uz_lat"
    script = " (Cyrillic script / кирилл алифбоси)" if wl == "uz_cyr" else ""
    text = (f"Mavzu: {o['topic']}\nFan: {o.get('subject') or ''}\n"
            f"Talaba uchun akademik taqdimot. Birinchi slayd — titul (mavzu, fan, 'Bajardi: ____'), "
            f"ikkinchisi — reja, oxirgisi — xulosa va foydalanilgan adabiyotlar.\n"
            f"Qo'shimcha talablar: {o.get('requirements') or 'yo`q'}")
    images = {"source": os.getenv("GAMMA_IMAGES", "aiGenerated")}
    if os.getenv("GAMMA_IMAGE_MODEL"):
        images["model"] = os.getenv("GAMMA_IMAGE_MODEL")
    body = {
        "inputText": text,
        "textMode": "generate",
        "format": "presentation",
        "numCards": int(o["volume"]),
        "exportAs": "pptx",
        "additionalInstructions": f"Write everything in language: {LANG.get(wl, 'en')}{script}. "
                                  "Academic, factual, no made-up statistics. Each slide 3-5 concise bullet points.",
        "textOptions": {"amount": "medium", "language": LANG.get(wl, "en"), "audience": "university students"},
        "imageOptions": images,
        "cardOptions": {"dimensions": "16x9"},
    }
    if os.getenv("GAMMA_THEME_ID"):
        body["themeId"] = os.getenv("GAMMA_THEME_ID")
    hdr = {"X-API-KEY": key(), "Content-Type": "application/json"}
    timeout = aiohttp.ClientTimeout(total=60)
    async with aiohttp.ClientSession(timeout=timeout) as s:
        for attempt in range(4):
            async with s.post(f"{API}/generations", json=body, headers=hdr) as r:
                data = await r.json(content_type=None)
                if r.status in (429, 503):
                    await asyncio.sleep(int(r.headers.get("Retry-After", "20")))
                    continue
                if r.status not in (200, 201):
                    raise RuntimeError(f"Gamma {r.status}: {str(data)[:200]}")
                gid = data["generationId"]
                if data.get("warnings"):
                    log.warning("Gamma: %s", data["warnings"])
                break
        else:
            raise RuntimeError("Gamma band (429/503)")
        for _ in range(120):  # 10 daqiqagacha
            await asyncio.sleep(5)
            async with s.get(f"{API}/generations/{gid}", headers=hdr) as r:
                st = await r.json(content_type=None)
            if st.get("status") == "completed":
                url = st.get("exportUrl")
                if not url:
                    raise RuntimeError("Gamma exportUrl bermadi")
                log.info("Gamma tayyor %s, kredit: %s", st.get("gammaUrl"), st.get("credits"))
                async with s.get(url, timeout=aiohttp.ClientTimeout(total=120)) as f:
                    return await f.read()
            if st.get("status") == "failed":
                raise RuntimeError(f"Gamma xato: {st.get('error')}")
        raise RuntimeError("Gamma vaqt tugadi")


async def credits() -> str:
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
        async with s.get(f"{API}/me", headers={"X-API-KEY": key()}) as r:
            return str(await r.json(content_type=None))[:300]
