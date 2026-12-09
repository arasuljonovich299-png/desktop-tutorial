import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")


def _ids(v: str) -> list[int]:
    return [int(x) for x in v.replace(" ", "").split(",") if x.strip().lstrip("-").isdigit()]


BOT_TOKEN = os.getenv("BOT_TOKEN", "")
ADMIN_IDS = _ids(os.getenv("ADMIN_IDS", ""))
OWNER_IDS = list(ADMIN_IDS)  # .env dagilar — asosiy egalar
# Buyurtmalar tushadigan guruh/kanal (ixtiyoriy). Bo'sh bo'lsa adminlarga shaxsan keladi.
ORDERS_CHAT_ID = int(os.getenv("ORDERS_CHAT_ID") or 0)
# Fikrlar e'lon qilinadigan kanal (ixtiyoriy)
REVIEWS_CHANNEL_ID = int(os.getenv("REVIEWS_CHANNEL_ID") or 0)

# Telegram Payments provayder tokenlari (@BotFather -> Payments -> Click / Payme)
CLICK_TOKEN = os.getenv("CLICK_PROVIDER_TOKEN", "")
PAYME_TOKEN = os.getenv("PAYME_PROVIDER_TOKEN", "")
# Karta orqali to'lov (chek bilan)
CARD_NUMBER = os.getenv("CARD_NUMBER", "")
CARD_OWNER = os.getenv("CARD_OWNER", "")

# AI (OpenAI-mos API: FreeLLMAPI, OpenRouter, Groq, OpenAI ...)
AI_BASE_URL = os.getenv("AI_BASE_URL", "http://127.0.0.1:3001/v1").rstrip("/")
AI_API_KEY = os.getenv("AI_API_KEY", "")
AI_MODEL = os.getenv("AI_MODEL", "auto")
# ChatGPT (OpenAI): kalit bo'lsa matn shu model bilan yoziladi va rasm xizmati ochiladi
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_TEXT_MODEL = os.getenv("OPENAI_TEXT_MODEL", "gpt-4.1-mini")
OPENAI_IMAGE_MODEL = os.getenv("OPENAI_IMAGE_MODEL", "gpt-image-1")

REF_PERCENT = int(os.getenv("REF_PERCENT", "10"))

# @HUMOcardbot ni avtomatik kuzatish (ixtiyoriy): my.telegram.org -> API development tools
TG_API_ID = int(os.getenv("TG_API_ID") or 0)
TG_API_HASH = os.getenv("TG_API_HASH", "")
HUMO_BOT = os.getenv("HUMO_BOT", "HUMOcardbot")
DB_PATH = ROOT / "data" / "bot.db"
FILES_DIR = ROOT / "data" / "files"
FILES_DIR.mkdir(parents=True, exist_ok=True)


def ai_enabled() -> bool:
    return bool(AI_API_KEY and AI_BASE_URL)


# Admin hali yo'q bo'lsa — bir martalik kod (konsolda chiqadi): /claim KOD
import secrets as _secrets
CLAIM_CODE = "" if ADMIN_IDS else _secrets.token_hex(4)


def save_admin(uid: int):
    ADMIN_IDS.append(uid)  # shu ro'yxat filtrlarda ishlatiladi
    OWNER_IDS.append(uid)
    env = ROOT / ".env"
    lines = env.read_text(encoding="utf-8").splitlines() if env.exists() else []
    lines = [ln for ln in lines if not ln.startswith("ADMIN_IDS=")] + [f"ADMIN_IDS={','.join(map(str, ADMIN_IDS))}"]
    env.write_text(chr(10).join(lines) + chr(10), encoding="utf-8")
