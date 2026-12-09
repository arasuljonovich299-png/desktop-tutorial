# @javohirdxbot — Akademik va IT xizmatlar boti

## Ishga tushirish
`start_bot.bat` ga ikki marta bosing. Bot yiqilsa, o'zi qayta ishga tushadi.

Bot faqat shu kompyuter yoqiq va oyna ochiq turganda ishlaydi. Doimiy ishlashi uchun uni VPS yoki hostingga ko'chirish kerak.

## Birinchi sozlash (bir marta)
Barcha sozlamalar `.env` faylida turadi. Uni Notepad'da oching, o'zgartiring, so'ng botni qayta ishga tushiring.

1. **Admin bo'lish.** Botga konsolda chiqqan `/claim KOD` buyrug'ini yuboring. ID'ingiz `.env` ga o'zi yoziladi.
   - O'z ID'ingizni bilish uchun botga `/id` yozing.
2. **To'lov.** Kamida bittasini sozlang, aks holda mijozda to'lov tugmasi chiqmaydi:
   - **Click / Payme:** @BotFather → `/mybots` → bot → **Payments** → Click yoki Payme → token oling. Uni `CLICK_PROVIDER_TOKEN` / `PAYME_PROVIDER_TOKEN` ga yozing. Avval test token bilan sinab ko'ring.
   - **Karta:** `CARD_NUMBER=8600 ...` va `CARD_OWNER=Ism F.` ni yozing. Mijoz chek yuboradi, siz «✅ Chek to'g'ri» ni bosasiz.
3. **AI (⚡ tezkor rejim).** FreeLLMAPI dashboard'idan (http://127.0.0.1:3001) API kalitni olib, `AI_API_KEY` ga yozing.
   - Kalit bo'lmasa, AI tugmasi ko'rinmaydi va hamma buyurtmalar mutaxassisga tushadi.
   - Istalgan OpenAI-mos API ham ishlaydi (OpenRouter, Groq, OpenAI). Buning uchun `AI_BASE_URL` va `AI_MODEL` ni o'zgartiring.
4. **Ixtiyoriy sozlamalar:**
   - `ORDERS_CHAT_ID` — buyurtmalar tushadigan guruh. Botni guruhga qo'shing va guruhda `/id` yozing.
   - `REVIEWS_CHANNEL_ID` — 4–5 yulduzli fikrlar chiqadigan kanal. Bot kanalda admin bo'lishi kerak.

## Mijoz uchun imkoniyatlar
- 3 til: o'zbek, rus, ingliz.
- 10 ta o'quv xizmati va 4 ta IT xizmati.
- Buyurtma bosqichlari: mavzu → fan → hajm → ish tili (lotin, kirill, rus, ingliz) → rejim → muddat → talablar va fayllar → promokod → narx.
- Narx avtomatik hisoblanadi: shoshilinch +50%, uzoq muddat -10%, AI -50%.
- ⚡ **AI tezkor rejim** (referat, kurs ishi, mustaqil ish, test, slayd, maqola, tezis, dars ishlanmasi). To'lovdan keyin 5–15 daqiqada tayyor fayl keladi:
  - Word: titul varag'i, mundarija, kirish, boblar, xulosa, adabiyotlar, Times New Roman 14, 1.5 interval, sahifa raqamlari.
  - PowerPoint: 16:9, rangli dizayn.
  - Test: javoblar kaliti bilan.
- To'lov: Click, Payme, karta (chek bilan), balansdan.
- 📦 Buyurtmalar tarixi, holat o'zgarganda xabarnoma.
- 🎁 Referal: do'st to'lovining 10% i balansga tushadi.
- 💬 Operator bilan chat, ⭐ baholash va fikrlar, ❓ savol-javob, 💰 narxlar ro'yxati.

## Admin uchun imkoniyatlar
`/admin` buyrug'i panelni ochadi: statistika, faol buyurtmalar, hammaga xabar yuborish, promokodlar.

Buyurtma kartasidagi tugmalar:
- 💰 Narx qo'yish (IT buyurtmalari uchun)
- ✅/❌ Chekni tasdiqlash
- 🛠 Ishga olish
- 🤖 AI qoralama (sizga keladi, tekshirasiz)
- 📤 Tayyor faylni yuborish
- ✉️ Mijozga yozish
- 🚫 Bekor qilish

Mijoz murojaatiga javob berish uchun uning xabariga **reply** qiling.

| Buyruq | Vazifasi |
|---|---|
| `/order 12` | #12 buyurtma kartasini ochadi |
| `/promo KOD 20 50` | 20% chegirmali promokod, 50 marta ishlatiladi |
| `/delpromo KOD` | promokodni o'chiradi |
| `/setprice referat 5000` | 1 bet, slayd yoki savol narxini o'zgartiradi |
| `/ban ID`, `/unban ID` | foydalanuvchini bloklaydi yoki blokdan chiqaradi |
| `/addbal ID 10000` | balansni to'ldiradi (manfiy son ham bo'ladi, pul qaytarish uchun) |

Standart narxlar `bot/services.py` faylida.

## Muhim
- AI yozgan adabiyotlar ro'yxatini bir ko'zdan kechiring, chunki AI ba'zan manbani noto'g'ri yozadi.
- Savol-javob bo'limida ish namuna sifatida berilishi aytilgan.
- Bot tokeni chatda ochiq ko'rindi. Xavfsizlik uchun @BotFather → `/revoke` orqali yangisini olib, `.env` ga yozish tavsiya etiladi.

## Yangi: avtomatik karta to'lovi (HUMO)

**Qanday ishlaydi:**
1. Mijoz «🏦 Karta» ni tanlaydi yoki «👛 Balans → ➕ To'ldirish» ni bosadi.
2. Bot unga **takrorlanmas summa** beradi, masalan `49 873` so'm.
3. Pul kartaga tushganda @HUMOcardbot sizga xabar yuboradi.
4. Bot shu summa bo'yicha to'lovni topadi: buyurtma o'zi tasdiqlanadi yoki pul balansga o'zi tushadi.

**Ulashning 2 yo'li:**
- **Oson:** @HUMOcardbot xabarini @javohirdxbot ga **forward** qiling. Bot summani tanib, to'lovni tasdiqlaydi.
- **To'liq avtomatik:**
  1. my.telegram.org → *API development tools* dan `api_id` va `api_hash` ni oling.
  2. Ularni `.env` dagi `TG_API_ID` va `TG_API_HASH` ga yozing.
  3. `humo_login.bat` ni oching. Telefon raqam va Telegram yuborgan kodni **o'zingiz** kiriting.
  4. Botni qayta ishga tushiring.

  Shundan keyin bot @HUMOcardbot chatini o'zi kuzatadi. U faqat shu chatni o'qiydi va hech narsa yubormaydi.

Agar summa hech bir kutilayotgan to'lovga mos kelmasa, adminga «👤 Mijozga kiritish» tugmasi keladi.

## Admin panel bo'limlari
| Bo'lim | Nima qiladi |
|---|---|
| 📊 Statistika | Tushum (24 soat, 7 kun, jami), mijozlar soni, baholar, eng ko'p sotilgan xizmatlar |
| 🗂 Buyurtma | Faol buyurtmalar ro'yxati |
| 👥 Mijozlar | ID, @username yoki ism bo'yicha qidirish. Mijoz kartasida: ➕/➖ pul, ✉️ xabar, 📦 buyurtmalar, 🚫 bloklash. Bu yerda eng ko'p to'laganlar, oxirgi mijozlar va «📡 Faollik» (botni kim bloklagani) ham bor |
| 💳 To'lovlar | Kutilayotgan to'lovlar va oxirgi tushumlar |
| 📣 Xabar | Hammaga xabar yuborish |
| 🎟 Promo | Promokodlar |
| ⚙️ Sozlama | Karta raqami, majburiy obuna kanali, referal foizi, AI'ni yoqish/o'chirish |
| 👮 Adminlar | Admin qo'shish yoki o'chirish (faqat 👑 egasi qila oladi) |
| 📥 Eksport | Buyurtmalar, mijozlar va to'lovlarni CSV (Excel) faylda olish |
