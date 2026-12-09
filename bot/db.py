import json
import time

import aiosqlite

from .config import DB_PATH

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, lang TEXT, name TEXT, username TEXT,
  ref_by INTEGER, balance INTEGER DEFAULT 0, banned INTEGER DEFAULT 0, created INTEGER);
CREATE TABLE IF NOT EXISTS orders(
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, service TEXT, topic TEXT, subject TEXT,
  volume INTEGER, wlang TEXT, mode TEXT, deadline TEXT, days INTEGER, requirements TEXT, files TEXT,
  price INTEGER DEFAULT 0, promo TEXT, discount INTEGER DEFAULT 0, status TEXT, pay_method TEXT,
  rating INTEGER, review TEXT, created INTEGER, updated INTEGER);
CREATE TABLE IF NOT EXISTS promos(code TEXT PRIMARY KEY, percent INTEGER, uses_left INTEGER);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS support(admin_msg INTEGER PRIMARY KEY, user_id INTEGER);
CREATE TABLE IF NOT EXISTS payments(
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, order_id INTEGER, kind TEXT, amount INTEGER,
  status TEXT DEFAULT 'pending', income_id INTEGER, created INTEGER, paid_at INTEGER);
CREATE TABLE IF NOT EXISTS incomes(
  id INTEGER PRIMARY KEY AUTOINCREMENT, hash TEXT UNIQUE, amount INTEGER, when_text TEXT, card TEXT,
  raw TEXT, source TEXT, payment_id INTEGER, credited_user INTEGER, created INTEGER);
"""

CACHE: dict = {}  # settings jadvalining nusxasi (sinxron o'qish uchun)


def cfg(key, default=None):
    v = CACHE.get(key)
    return default if v in (None, "") else v


async def init():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.executescript(SCHEMA)
        await db.commit()
        async with db.execute("SELECT key, value FROM settings") as cur:
            for k, v in await cur.fetchall():
                CACHE[k] = json.loads(v)


async def q(sql: str, *args, one=False, all=False):
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute(sql, args)
        if one:
            r = await cur.fetchone()
            return dict(r) if r else None
        if all:
            return [dict(r) for r in await cur.fetchall()]
        await db.commit()
        return cur.lastrowid


# ---- users ----
async def get_user(uid: int):
    return await q("SELECT * FROM users WHERE id=?", uid, one=True)


async def add_user(uid, name, username, ref_by=None):
    await q("INSERT OR IGNORE INTO users(id,lang,name,username,ref_by,created) VALUES(?,?,?,?,?,?)",
            uid, None, name, username, ref_by, int(time.time()))
    await q("UPDATE users SET name=?, username=? WHERE id=?", name, username, uid)


async def set_lang(uid, lang):
    await q("UPDATE users SET lang=? WHERE id=?", lang, uid)


async def add_balance(uid, amount):
    await q("UPDATE users SET balance=balance+? WHERE id=?", amount, uid)


# ---- orders ----
async def create_order(**f) -> int:
    f.setdefault("files", [])
    f["files"] = json.dumps(f["files"])
    now = int(time.time())
    f["created"] = f["updated"] = now
    cols = ",".join(f)
    return await q(f"INSERT INTO orders({cols}) VALUES({','.join('?' * len(f))})", *f.values())


async def get_order(oid: int):
    o = await q("SELECT * FROM orders WHERE id=?", oid, one=True)
    if o:
        o["files"] = json.loads(o["files"] or "[]")
    return o


async def update_order(oid: int, **f):
    f["updated"] = int(time.time())
    sets = ",".join(f"{k}=?" for k in f)
    await q(f"UPDATE orders SET {sets} WHERE id=?", *f.values(), oid)


# ---- settings ----
async def get_setting(key, default=None):
    r = await q("SELECT value FROM settings WHERE key=?", key, one=True)
    return json.loads(r["value"]) if r else default


async def set_setting(key, value):
    await q("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)", key, json.dumps(value))
    CACHE[key] = value
