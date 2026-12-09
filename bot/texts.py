"""Bot matnlari: uz / ru / en."""

T = {
    "choose_lang": {
        "uz": "🌐 Tilni tanlang:", "ru": "🌐 Выберите язык:", "en": "🌐 Choose a language:"},
    "welcome": {
        "uz": ("🎓 <b>Assalomu alaykum, {name}!</b>\n\n"
               "Talabalar va o'qituvchilar uchun <b>sifatli, o'z vaqtida va hamyonbop</b> xizmatlar 💯\n\n"
               "📚 Slayd, referat, mustaqil ish, kurs ishi, test, esse, maqola, tezis, keys, glossariy, krossvord, dars ishlanmasi, diplom\n"
               "💻 Veb-sayt, veb-ilova, mobil ilova, Telegram bot\n\n"
               "⚡ Mavzuni yuboring — ish <b>darhol</b>, bir necha daqiqada tayyor (Word/PowerPoint + PDF)\n"
               "🎁 Balansni to'ldirsangiz <b>+30% gacha bonus</b>\n"
               "🆓 Bepul: faylni PDF ga o'tkazish va ZIP qilish\n\n"
               "Quyidagi menyudan tanlang 👇"),
        "ru": ("🎓 <b>Здравствуйте, {name}!</b>\n\n"
               "<b>Качественно, в срок и недорого</b> — для студентов и преподавателей 💯\n\n"
               "📚 Презентации, рефераты, самостоятельные, курсовые, тесты, эссе, статьи, тезисы, кейсы, глоссарии, кроссворды, планы уроков, дипломные\n"
               "💻 Сайты, веб-приложения, мобильные приложения, Telegram-боты\n\n"
               "⚡ Отправьте тему — работа готова <b>сразу</b>, за несколько минут (Word/PowerPoint + PDF)\n"
               "🎁 Пополняйте баланс — <b>бонус до +30%</b>\n"
               "🆓 Бесплатно: конвертация в PDF и ZIP-архивы\n\n"
               "Выберите в меню 👇"),
        "en": ("🎓 <b>Hello, {name}!</b>\n\n"
               "<b>Quality, on time and affordable</b> — for students and teachers 💯\n\n"
               "📚 Slides, essays, independent work, course papers, tests, articles, abstracts, case studies, glossaries, crosswords, lesson plans, theses\n"
               "💻 Websites, web apps, mobile apps, Telegram bots\n\n"
               "⚡ Send a topic — your work is ready <b>instantly</b>, in minutes (Word/PowerPoint + PDF)\n"
               "🎁 Top up your balance — <b>up to +30% bonus</b>\n"
               "🆓 Free: convert files to PDF and make ZIP archives\n\n"
               "Choose from the menu 👇"),
    },
    # ---- asosiy menyu ----
    "m_order": {"uz": "🛒 Buyurtma", "ru": "🛒 Заказать", "en": "🛒 Order"},
    "m_my": {"uz": "📦 Buyurtmalarim", "ru": "📦 Заказы", "en": "📦 My orders"},
    "m_prices": {"uz": "💰 Narxlar", "ru": "💰 Цены", "en": "💰 Prices"},
    "m_ref": {"uz": "🎁 Taklif", "ru": "🎁 Пригласить", "en": "🎁 Invite"},
    "m_balance": {"uz": "👛 Balans", "ru": "👛 Баланс", "en": "👛 Balance"},
    "m_support": {"uz": "💬 Operator", "ru": "💬 Оператор", "en": "💬 Support"},
    "m_faq": {"uz": "❓ Yordam", "ru": "❓ Помощь", "en": "❓ Help"},
    "m_reviews": {"uz": "⭐ Fikrlar", "ru": "⭐ Отзывы", "en": "⭐ Reviews"},
    "m_lang": {"uz": "🌐 Til", "ru": "🌐 Язык", "en": "🌐 Language"},
    "m_more": {"uz": "📚 Boshqa xizmatlar", "ru": "📚 Другие услуги", "en": "📚 More services"},
    "m_pdf": {"uz": "📑 PDF qilish", "ru": "📑 Сделать PDF", "en": "📑 Make PDF"},
    "m_zip": {"uz": "🗜 ZIP qilish", "ru": "🗜 Сделать ZIP", "en": "🗜 Make ZIP"},
    "promo_btn": {"uz": "🎟 Promokod", "ru": "🎟 Промокод", "en": "🎟 Promo code"},
    "topup_menu": {
        "uz": "👛 Balansingiz: <b>{b}</b>\n\n💳 Balansni to'ldiring va bonus oling:\n{tiers}{aksiya}\n⚡ To'lov bir necha soniyada avtomatik tasdiqlanadi. Summani tanlang 👇",
        "ru": "👛 Ваш баланс: <b>{b}</b>\n\n💳 Пополните баланс и получите бонус:\n{tiers}{aksiya}\n⚡ Оплата подтверждается автоматически за секунды. Выберите сумму 👇",
        "en": "👛 Your balance: <b>{b}</b>\n\n💳 Top up and get a bonus:\n{tiers}{aksiya}\n⚡ Payments are confirmed automatically in seconds. Choose an amount 👇"},
    "tier_line": {"uz": "🎁 {m} dan: <b>+{p}%</b>", "ru": "🎁 от {m}: <b>+{p}%</b>", "en": "🎁 from {m}: <b>+{p}%</b>"},
    "aksiya_line": {"uz": "🔥 <b>AKSIYA!</b> {m} va undan ko'p to'lovga yana <b>+{p}%</b> ({h} gacha)",
                    "ru": "🔥 <b>АКЦИЯ!</b> При оплате от {m} ещё <b>+{p}%</b> (до {h})",
                    "en": "🔥 <b>PROMO!</b> Extra <b>+{p}%</b> on payments from {m} (until {h})"},
    "topup_other": {"uz": "✏️ Boshqa summa", "ru": "✏️ Другая сумма", "en": "✏️ Other amount"},
    "need_more": {
        "uz": "💰 Narx: <b>{p}</b>\n👛 Balansingiz: {b}\n➖ Yetmaydi: <b>{need}</b>\n\nBalansni to'ldiring — pul tushishi bilan ish <b>avtomatik</b> boshlanadi 👇",
        "ru": "💰 Цена: <b>{p}</b>\n👛 Ваш баланс: {b}\n➖ Не хватает: <b>{need}</b>\n\nПополните баланс — работа начнётся <b>автоматически</b>, как только деньги поступят 👇",
        "en": "💰 Price: <b>{p}</b>\n👛 Your balance: {b}\n➖ Missing: <b>{need}</b>\n\nTop up your balance — the work starts <b>automatically</b> once the money arrives 👇"},
    "paid_from_balance": {"uz": "✅ Balansdan <b>{p}</b> yechildi. Qoldiq: {b}", "ru": "✅ С баланса списано <b>{p}</b>. Остаток: {b}",
                          "en": "✅ <b>{p}</b> paid from your balance. Remaining: {b}"},
    "bonus_word": {"uz": "bonus", "ru": "бонус", "en": "bonus"},
    "pdf_ask": {"uz": "📑 PDF ga o'tkaziladigan faylni yuboring: Word, PowerPoint, Excel, txt yoki rasm. Bir nechta rasm yuborsangiz, bitta PDF qilib beraman. <b>Bepul!</b>",
                "ru": "📑 Отправьте файл для конвертации в PDF: Word, PowerPoint, Excel, txt или фото. Несколько фото — объединю в один PDF. <b>Бесплатно!</b>",
                "en": "📑 Send a file to convert to PDF: Word, PowerPoint, Excel, txt or images. Several images become one PDF. <b>Free!</b>"},
    "pdf_wait": {"uz": "⏳ PDF tayyorlanmoqda...", "ru": "⏳ Готовлю PDF...", "en": "⏳ Making the PDF..."},
    "pdf_bad": {"uz": "⚠️ Bu faylni PDF ga o'tkazib bo'lmadi. Word, PowerPoint, Excel, txt yoki rasm yuboring.",
                "ru": "⚠️ Не удалось конвертировать. Отправьте Word, PowerPoint, Excel, txt или фото.",
                "en": "⚠️ Couldn't convert this file. Send Word, PowerPoint, Excel, txt or an image."},
    "imgs_added": {"uz": "🖼 Rasmlar: {n} ta. Yana yuboring yoki «✅ PDF qilish» ni bosing.",
                   "ru": "🖼 Фото: {n}. Отправьте ещё или нажмите «✅ PDF».", "en": "🖼 Images: {n}. Send more or press «✅ PDF»."},
    "imgs_btn": {"uz": "✅ PDF qilish", "ru": "✅ PDF", "en": "✅ PDF"},
    "file_big": {"uz": "⚠️ Fayl 20 MB dan katta — Telegram botlarga bundan kattasini yuklashga ruxsat bermaydi.",
                 "ru": "⚠️ Файл больше 20 МБ — Telegram не даёт ботам скачивать файлы больше.",
                 "en": "⚠️ The file is over 20 MB — Telegram doesn't let bots download bigger files."},
    "zip_ask": {"uz": "🗜 ZIP qilinadigan fayllarni yuboring, so'ng «✅ ZIP qilish» ni bosing. <b>Bepul!</b>",
                "ru": "🗜 Отправьте файлы для архива, затем нажмите «✅ Создать ZIP». <b>Бесплатно!</b>",
                "en": "🗜 Send the files to archive, then press «✅ Make ZIP». <b>Free!</b>"},
    "zip_btn": {"uz": "✅ ZIP qilish", "ru": "✅ Создать ZIP", "en": "✅ Make ZIP"},
    "zip_added": {"uz": "📥 Qo'shildi: {n} ta fayl", "ru": "📥 Добавлено файлов: {n}", "en": "📥 Files added: {n}"},
    "zip_empty": {"uz": "Avval fayl yuboring 📎", "ru": "Сначала отправьте файлы 📎", "en": "Send files first 📎"},
    "zip_big": {"uz": "⚠️ Jami hajm 45 MB dan oshdi.", "ru": "⚠️ Общий размер больше 45 МБ.", "en": "⚠️ Total size is over 45 MB."},
    "back": {"uz": "⬅️ Orqaga", "ru": "⬅️ Назад", "en": "⬅️ Back"},
    "cancel": {"uz": "❌ Bekor qilish", "ru": "❌ Отмена", "en": "❌ Cancel"},
    "cancelled": {"uz": "Bekor qilindi.", "ru": "Отменено.", "en": "Cancelled."},
    "main_menu": {"uz": "🏠 Asosiy menyu", "ru": "🏠 Главное меню", "en": "🏠 Main menu"},
    # ---- buyurtma ----
    "choose_cat": {"uz": "Qaysi yo'nalish?", "ru": "Какое направление?", "en": "Which category?"},
    "cat_edu": {"uz": "📚 O'quv va ilmiy ishlar", "ru": "📚 Учебные и научные работы", "en": "📚 Academic work"},
    "cat_soft": {"uz": "💻 Dasturiy xizmatlar", "ru": "💻 IT-услуги", "en": "💻 Software services"},
    "choose_service": {"uz": "Xizmatni tanlang:", "ru": "Выберите услугу:", "en": "Choose a service:"},
    "ask_topic": {"uz": "✏️ <b>Mavzuni</b> yozing:", "ru": "✏️ Напишите <b>тему</b>:", "en": "✏️ Send the <b>topic</b>:"},
    "ask_soft_desc": {
        "uz": "✏️ Loyihangizni batafsil yozing: nima qilishi kerak, qanday bo'limlar, namunalar (havola), taxminiy byudjet.",
        "ru": "✏️ Опишите проект подробно: что должен делать, какие разделы, примеры (ссылки), примерный бюджет.",
        "en": "✏️ Describe your project in detail: what it should do, sections, examples (links), approximate budget."},
    "ask_subject": {"uz": "📘 <b>Fan</b> yoki yo'nalish nomini yozing:", "ru": "📘 Напишите <b>предмет</b> или направление:",
                    "en": "📘 Send the <b>subject</b> or field:"},
    "ask_volume": {"uz": "📏 Hajmini tanlang ({unit}) yoki raqam yozing ({min}–{max}):",
                   "ru": "📏 Выберите объём ({unit}) или напишите число ({min}–{max}):",
                   "en": "📏 Choose the size ({unit}) or type a number ({min}–{max}):"},
    "bad_volume": {"uz": "⚠️ {min} dan {max} gacha raqam yozing.", "ru": "⚠️ Введите число от {min} до {max}.",
                   "en": "⚠️ Enter a number from {min} to {max}."},
    "ask_wlang": {"uz": "🔤 Ish qaysi tilda bo'lsin?", "ru": "🔤 На каком языке работа?", "en": "🔤 Which language should the work be in?"},
    "ask_mode": {
        "uz": ("Qanday tayyorlaymiz?\n\n⚡ <b>AI tezkor</b> — 5–15 daqiqada, narxi 50% arzon. Avtomatik tayyorlanadi.\n"
               "👨‍🎓 <b>Mutaxassis</b> — tajribali muallif qo'lda yozadi, talablaringizga to'liq moslanadi."),
        "ru": ("Как выполнить?\n\n⚡ <b>AI-экспресс</b> — за 5–15 минут, на 50% дешевле. Готовится автоматически.\n"
               "👨‍🎓 <b>Специалист</b> — опытный автор пишет вручную, полностью по вашим требованиям."),
        "en": ("How should we make it?\n\n⚡ <b>AI express</b> — in 5–15 minutes, 50% cheaper. Generated automatically.\n"
               "👨‍🎓 <b>Specialist</b> — an experienced author writes it by hand, fully to your requirements.")},
    "mode_ai": {"uz": "⚡ Darhol", "ru": "⚡ Сразу", "en": "⚡ Instant"},
    "mode_pro": {"uz": "👨‍🎓 Mutaxassis", "ru": "👨‍🎓 Специалист", "en": "👨‍🎓 Specialist"},
    "ask_deadline": {"uz": "⏰ Qachongacha kerak?", "ru": "⏰ К какому сроку?", "en": "⏰ When do you need it?"},
    "dl_d1": {"uz": "🔥 1 kun (+50%)", "ru": "🔥 1 день (+50%)", "en": "🔥 1 day (+50%)"},
    "dl_d3": {"uz": "⚡ 2–3 kun (+20%)", "ru": "⚡ 2–3 дня (+20%)", "en": "⚡ 2–3 days (+20%)"},
    "dl_d7": {"uz": "📅 4–7 kun", "ru": "📅 4–7 дней", "en": "📅 4–7 days"},
    "dl_d14": {"uz": "🐢 7+ kun (-10%)", "ru": "🐢 7+ дней (-10%)", "en": "🐢 7+ days (-10%)"},
    "ask_req": {
        "uz": ("📎 Qo'shimcha talablar bormi? O'qituvchi talablari, reja, namuna fayl, rasm — hammasini yuboring.\n"
               "Tugatgach <b>✅ Davom etish</b> ni bosing. Talab bo'lmasa ham bosavering."),
        "ru": ("📎 Есть дополнительные требования? Требования преподавателя, план, образец, фото — отправьте всё.\n"
               "Затем нажмите <b>✅ Продолжить</b>. Если требований нет — просто нажмите."),
        "en": ("📎 Any extra requirements? Teacher's rules, outline, sample file, photos — send them all.\n"
               "Then press <b>✅ Continue</b>. No requirements? Just press it.")},
    "req_saved": {"uz": "✅ Qabul qilindi ({n}). Yana yuboring yoki «Davom etish».",
                  "ru": "✅ Принято ({n}). Отправьте ещё или «Продолжить».",
                  "en": "✅ Received ({n}). Send more or press «Continue»."},
    "continue": {"uz": "✅ Davom etish", "ru": "✅ Продолжить", "en": "✅ Continue"},
    "ask_promo": {"uz": "🎟 Promokod bormi? Yozing yoki «O'tkazib yuborish».",
                  "ru": "🎟 Есть промокод? Напишите или «Пропустить».",
                  "en": "🎟 Have a promo code? Type it or press «Skip»."},
    "skip": {"uz": "⏭ O'tkazib yuborish", "ru": "⏭ Пропустить", "en": "⏭ Skip"},
    "promo_ok": {"uz": "🎉 Promokod qabul qilindi: -{p}%", "ru": "🎉 Промокод принят: -{p}%", "en": "🎉 Promo code applied: -{p}%"},
    "promo_bad": {"uz": "⚠️ Bunday promokod yo'q yoki muddati tugagan.", "ru": "⚠️ Промокод не найден или истёк.",
                  "en": "⚠️ Promo code not found or expired."},
    "summary": {"uz": "🧾 <b>Buyurtma</b>", "ru": "🧾 <b>Заказ</b>", "en": "🧾 <b>Order</b>"},
    "f_service": {"uz": "Xizmat", "ru": "Услуга", "en": "Service"},
    "f_topic": {"uz": "Mavzu", "ru": "Тема", "en": "Topic"},
    "f_subject": {"uz": "Fan", "ru": "Предмет", "en": "Subject"},
    "f_volume": {"uz": "Hajm", "ru": "Объём", "en": "Size"},
    "f_wlang": {"uz": "Til", "ru": "Язык", "en": "Language"},
    "f_mode": {"uz": "Rejim", "ru": "Режим", "en": "Mode"},
    "f_deadline": {"uz": "Muddat", "ru": "Срок", "en": "Deadline"},
    "f_files": {"uz": "Fayllar", "ru": "Файлы", "en": "Files"},
    "f_price": {"uz": "Narx", "ru": "Цена", "en": "Price"},
    "f_status": {"uz": "Holat", "ru": "Статус", "en": "Status"},
    "price_neg": {"uz": "kelishiladi (operator narx yuboradi)", "ru": "договорная (оператор пришлёт цену)",
                  "en": "negotiable (operator will send a price)"},
    "confirm": {"uz": "✅ Tasdiqlash", "ru": "✅ Подтвердить", "en": "✅ Confirm"},
    "order_created": {
        "uz": "✅ Buyurtma <b>#{id}</b> qabul qilindi! To'lov usulini tanlang 👇",
        "ru": "✅ Заказ <b>#{id}</b> принят! Выберите способ оплаты 👇",
        "en": "✅ Order <b>#{id}</b> received! Choose a payment method 👇"},
    "order_created_soft": {
        "uz": "✅ Buyurtma <b>#{id}</b> qabul qilindi! Operator tez orada narx va muddatni yuboradi.",
        "ru": "✅ Заказ <b>#{id}</b> принят! Оператор скоро пришлёт цену и срок.",
        "en": "✅ Order <b>#{id}</b> received! The operator will send a price and timeline soon."},
    # ---- to'lov ----
    "pay_click": {"uz": "💳 Click", "ru": "💳 Click", "en": "💳 Click"},
    "pay_payme": {"uz": "💳 Payme", "ru": "💳 Payme", "en": "💳 Payme"},
    "pay_card": {"uz": "🏦 Karta orqali (chek)", "ru": "🏦 Перевод на карту (чек)", "en": "🏦 Card transfer (receipt)"},
    "pay_balance": {"uz": "👛 Balansdan ({b})", "ru": "👛 С баланса ({b})", "en": "👛 From balance ({b})"},
    "card_info": {
        "uz": ("🏦 Kartaga <b>aynan shu summani</b> o'tkazing:\n\n💰 <code>{amount}</code> so'm\n💳 <code>{card}</code>\n👤 {owner}\n\n"
               "⚡ Pul tushishi bilan bot <b>o'zi tasdiqlaydi</b>. Summani o'zgartirmang, aks holda avtomatik aniqlanmaydi.\n"
               "⏳ Tasdiq kelmasa, chek rasmini shu yerga yuboring 📸"),
        "ru": ("🏦 Переведите на карту <b>ровно эту сумму</b>:\n\n💰 <code>{amount}</code> сум\n💳 <code>{card}</code>\n👤 {owner}\n\n"
               "⚡ Бот <b>сам подтвердит</b> оплату, как только деньги поступят. Не меняйте сумму, иначе оплата не определится.\n"
               "⏳ Если подтверждения нет — отправьте сюда фото чека 📸"),
        "en": ("🏦 Transfer <b>exactly this amount</b> to the card:\n\n💰 <code>{amount}</code> UZS\n💳 <code>{card}</code>\n👤 {owner}\n\n"
               "⚡ The bot <b>confirms automatically</b> as soon as the money arrives. Don't change the amount, or it won't be detected.\n"
               "⏳ No confirmation? Send the receipt photo here 📸")},
    "topup_btn": {"uz": "➕ Balansni to'ldirish", "ru": "➕ Пополнить баланс", "en": "➕ Top up balance"},
    "ask_topup": {"uz": "💰 Qancha summa kiritmoqchisiz? (kamida 5 000 so'm)", "ru": "💰 На какую сумму пополнить? (от 5 000 сум)",
                  "en": "💰 How much do you want to add? (min 5 000 UZS)"},
    "bad_topup": {"uz": "⚠️ 5 000 dan 50 000 000 gacha son yozing.", "ru": "⚠️ Введите число от 5 000 до 50 000 000.",
                  "en": "⚠️ Enter a number from 5 000 to 50 000 000."},
    "topup_done": {"uz": "💚 Balansingizga <b>+{amount}</b> tushdi!\n👛 Balans: <b>{b}</b>",
                   "ru": "💚 На баланс зачислено <b>+{amount}</b>!\n👛 Баланс: <b>{b}</b>",
                   "en": "💚 <b>+{amount}</b> added to your balance!\n👛 Balance: <b>{b}</b>"},
    "admin_credit": {"uz": "🎁 Balansingizga <b>{amount}</b> kiritildi.\n👛 Balans: <b>{b}</b>",
                     "ru": "🎁 На ваш баланс зачислено <b>{amount}</b>.\n👛 Баланс: <b>{b}</b>",
                     "en": "🎁 <b>{amount}</b> was added to your balance.\n👛 Balance: <b>{b}</b>"},
    "sub_need": {"uz": "📢 Botdan foydalanish uchun kanalimizga obuna bo'ling, so'ng «✅ Tekshirish» ni bosing.",
                 "ru": "📢 Чтобы пользоваться ботом, подпишитесь на наш канал и нажмите «✅ Проверить».",
                 "en": "📢 To use the bot, subscribe to our channel and press «✅ Check»."},
    "sub_join": {"uz": "📢 Obuna bo'lish", "ru": "📢 Подписаться", "en": "📢 Subscribe"},
    "sub_check": {"uz": "✅ Tekshirish", "ru": "✅ Проверить", "en": "✅ Check"},
    "topup_rejected": {"uz": "❌ Chek tasdiqlanmadi. Savol bo'lsa operatorga yozing.", "ru": "❌ Чек не подтверждён. Если есть вопросы — напишите оператору.",
                       "en": "❌ The receipt was not confirmed. Contact support if you have questions."},
    "sub_no": {"uz": "Hali obuna bo'lmagansiz", "ru": "Вы ещё не подписались", "en": "You haven't subscribed yet"},
    "receipt_sent": {"uz": "⏳ Chek tekshirilmoqda. Tasdiqlangach xabar beramiz.",
                     "ru": "⏳ Чек на проверке. Сообщим после подтверждения.",
                     "en": "⏳ Receipt is being checked. We'll notify you once confirmed."},
    "paid": {"uz": "💚 To'lov qabul qilindi! Buyurtma #{id} ishga olindi.",
             "ru": "💚 Оплата получена! Заказ #{id} в работе.", "en": "💚 Payment received! Order #{id} is in progress."},
    "receipt_rejected": {"uz": "❌ Buyurtma #{id} bo'yicha chek tasdiqlanmadi. Operator bilan bog'laning.",
                         "ru": "❌ Чек по заказу #{id} не подтверждён. Свяжитесь с оператором.",
                         "en": "❌ The receipt for order #{id} was not confirmed. Please contact support."},
    "price_set": {"uz": "💰 Buyurtma #{id} narxi: <b>{amount}</b>\nMuddat: {days} kun. To'lov usulini tanlang 👇",
                  "ru": "💰 Цена заказа #{id}: <b>{amount}</b>\nСрок: {days} дн. Выберите способ оплаты 👇",
                  "en": "💰 Order #{id} price: <b>{amount}</b>\nTimeline: {days} days. Choose a payment method 👇"},
    "ai_working": {"uz": "⚡ Ishingiz tayyorlanmoqda... Odatda 3–10 daqiqa. Tayyor bo'lgach fayl keladi.",
                   "ru": "⚡ Ваша работа готовится... Обычно 3–10 минут. Файл придёт, как только будет готов.",
                   "en": "⚡ Your work is being prepared... Usually 3–10 minutes. The file will arrive when ready."},
    "ai_failed": {"uz": "⚠️ AI tayyorlay olmadi, buyurtma mutaxassisga o'tkazildi. Xavotir olmang, o'z vaqtida tayyor bo'ladi.",
                  "ru": "⚠️ AI не справился, заказ передан специалисту. Не волнуйтесь, всё будет в срок.",
                  "en": "⚠️ AI couldn't finish, your order went to a specialist. Don't worry, it will be on time."},
    "done": {"uz": "🎉 Buyurtma <b>#{id}</b> tayyor! Fayl yuqorida 👆\n\nIltimos, ishimizni baholang:",
             "ru": "🎉 Заказ <b>#{id}</b> готов! Файл выше 👆\n\nПожалуйста, оцените нашу работу:",
             "en": "🎉 Order <b>#{id}</b> is ready! The file is above 👆\n\nPlease rate our work:"},
    "ask_review": {"uz": "✍️ Qisqa fikr yozing (yoki «O'tkazib yuborish»):",
                   "ru": "✍️ Напишите короткий отзыв (или «Пропустить»):",
                   "en": "✍️ Write a short review (or «Skip»):"},
    "thanks_review": {"uz": "🙏 Rahmat! Fikringiz biz uchun muhim.", "ru": "🙏 Спасибо! Ваше мнение важно для нас.",
                      "en": "🙏 Thank you! Your feedback matters."},
    "status_changed": {"uz": "🔔 Buyurtma #{id} holati: <b>{status}</b>", "ru": "🔔 Статус заказа #{id}: <b>{status}</b>",
                       "en": "🔔 Order #{id} status: <b>{status}</b>"},
    "no_orders": {"uz": "Sizda hali buyurtma yo'q.", "ru": "У вас пока нет заказов.", "en": "You have no orders yet."},
    "my_orders": {"uz": "📦 <b>Buyurtmalaringiz</b> (oxirgi 10 ta):", "ru": "📦 <b>Ваши заказы</b> (последние 10):",
                  "en": "📦 <b>Your orders</b> (last 10):"},
    "pay_now": {"uz": "💳 To'lash", "ru": "💳 Оплатить", "en": "💳 Pay"},
    # ---- boshqa ----
    "prices_title": {"uz": "💰 <b>Narxlar</b>\n", "ru": "💰 <b>Цены</b>\n",
                     "en": "💰 <b>Prices</b>\n"},
    "prices_foot": {
        "uz": "\n⚡ Referat, slayd, test, mustaqil ish va boshqalar to'lovdan keyin darhol tayyor\n💻 Dasturiy xizmatlar: narx kelishiladi",
        "ru": "\n⚡ Рефераты, презентации, тесты и др. — готовы сразу после оплаты\n💻 IT-услуги: цена договорная",
        "en": "\n⚡ Essays, slides, tests and more are ready right after payment\n💻 Software services: negotiable"},
    "per": {"uz": "/", "ru": "/", "en": "/"},
    "ref_text": {
        "uz": ("🎁 <b>Do'stlaringizni taklif qiling!</b>\n\nDo'stingiz har bir buyurtma to'laganda, uning <b>{p}%</b> i balansingizga tushadi. "
               "Balans bilan keyingi buyurtmalarni to'lashingiz mumkin.\n\n🔗 Sizning havolangiz:\n{link}\n\n👥 Taklif qilganlar: <b>{n}</b>"),
        "ru": ("🎁 <b>Приглашайте друзей!</b>\n\nС каждого оплаченного заказа друга <b>{p}%</b> поступает на ваш баланс. "
               "Балансом можно оплачивать следующие заказы.\n\n🔗 Ваша ссылка:\n{link}\n\n👥 Приглашено: <b>{n}</b>"),
        "en": ("🎁 <b>Invite your friends!</b>\n\nYou get <b>{p}%</b> of every order your friend pays, added to your balance. "
               "Use the balance to pay for your next orders.\n\n🔗 Your link:\n{link}\n\n👥 Invited: <b>{n}</b>")},
    "balance_text": {"uz": "👛 Balansingiz: <b>{b}</b>", "ru": "👛 Ваш баланс: <b>{b}</b>", "en": "👛 Your balance: <b>{b}</b>"},
    "support_on": {
        "uz": "💬 Savolingizni yozing — operator javob beradi. Chiqish uchun «❌ Bekor qilish».",
        "ru": "💬 Напишите вопрос — оператор ответит. Для выхода «❌ Отмена».",
        "en": "💬 Type your question — an operator will reply. Press «❌ Cancel» to exit."},
    "support_sent": {"uz": "📨 Yuborildi. Operator javobini shu yerda olasiz.", "ru": "📨 Отправлено. Ответ оператора придёт сюда.",
                     "en": "📨 Sent. You'll get the operator's reply here."},
    "support_reply": {"uz": "💬 <b>Operator:</b>\n", "ru": "💬 <b>Оператор:</b>\n", "en": "💬 <b>Operator:</b>\n"},
    "faq": {
        "uz": ("❓ <b>Ko'p beriladigan savollar</b>\n\n"
               "<b>Qancha vaqtda tayyor bo'ladi?</b>\nTo'lovdan keyin darhol: odatda 3–10 daqiqa. Diplom va amaliyot hisoboti — kelishilgan muddatda.\n\n"
               "<b>Qaysi tillarda?</b>\n13 tilda: o'zbek (lotin va kirill), rus, ingliz, qoraqalpoq, qozoq, qirg'iz, tojik, turkman, turk, nemis, fransuz, arab.\n\n"
               "<b>Format qanday?</b>\nWord (.docx): Times New Roman 14, 1.5 interval, titul varag'i, mundarija, adabiyotlar. Slaydlar — PowerPoint (.pptx). Har bir ish PDF da ham yuboriladi.\n\n"
               "<b>Tuzatish kiritasizmi?</b>\nHa, talabingizga mos bo'lmasa bepul tuzatib beramiz (💬 Operator).\n\n"
               "<b>To'lov qanday?</b>\n👛 Balansni kartaga o'tkazma bilan to'ldirasiz — bir necha soniyada avtomatik tasdiqlanadi va bonus qo'shiladi (10 000 dan +20%, 20 000 dan +25%, 50 000 dan +30%). Buyurtmalar balansdan darhol to'lanadi.\n\n"
               "<b>Muhim</b>\nTayyor ish namuna va yordamchi material sifatida beriladi. Uni o'qib, o'zingizga moslashtiring — "
               "o'quv yurtingiz qoidalariga rioya qilish sizning mas'uliyatingizda."),
        "ru": ("❓ <b>Частые вопросы</b>\n\n"
               "<b>Сколько ждать?</b>\nСразу после оплаты: обычно 3–10 минут. Дипломные и отчёты по практике — в согласованный срок.\n\n"
               "<b>На каких языках?</b>\nНа 13 языках: узбекский (латиница и кириллица), русский, английский, каракалпакский, казахский, киргизский, таджикский, туркменский, турецкий, немецкий, французский, арабский.\n\n"
               "<b>Какой формат?</b>\nWord (.docx): Times New Roman 14, интервал 1.5, титульный лист, содержание, литература. Презентации — PowerPoint (.pptx). Каждая работа также в PDF.\n\n"
               "<b>Вносите правки?</b>\nДа, бесплатно, если работа не соответствует требованиям (💬 Оператор).\n\n"
               "<b>Как оплатить?</b>\n👛 Пополняете баланс переводом на карту — подтверждается автоматически за секунды, плюс бонус (от 10 000 +20%, от 20 000 +25%, от 50 000 +30%). Заказы оплачиваются с баланса сразу.\n\n"
               "<b>Важно</b>\nГотовая работа предоставляется как образец и вспомогательный материал. Прочитайте и доработайте её — "
               "соблюдение правил вашего вуза остаётся вашей ответственностью."),
        "en": ("❓ <b>FAQ</b>\n\n"
               "<b>How long does it take?</b>\nRight after payment: usually 3–10 minutes. Theses and internship reports — by the agreed deadline.\n\n"
               "<b>Which languages?</b>\n13 languages: Uzbek (Latin and Cyrillic), Russian, English, Karakalpak, Kazakh, Kyrgyz, Tajik, Turkmen, Turkish, German, French, Arabic.\n\n"
               "<b>What format?</b>\nWord (.docx): Times New Roman 14, 1.5 spacing, title page, contents, references. Slides — PowerPoint (.pptx). Every work also comes as a PDF.\n\n"
               "<b>Do you make revisions?</b>\nYes, for free if the work doesn't meet your requirements (💬 Support).\n\n"
               "<b>How do I pay?</b>\n👛 Top up your balance by card transfer — confirmed automatically in seconds, plus a bonus (from 10 000 +20%, from 20 000 +25%, from 50 000 +30%). Orders are paid from the balance instantly.\n\n"
               "<b>Important</b>\nThe finished work is provided as a sample and study aid. Read it and adapt it — "
               "following your school's rules is your responsibility.")},
    "no_reviews": {"uz": "Hozircha fikrlar yo'q.", "ru": "Пока нет отзывов.", "en": "No reviews yet."},
    "reviews_title": {"uz": "⭐ <b>Mijozlar fikrlari</b> (o'rtacha {avg} / 5, {n} ta)\n",
                      "ru": "⭐ <b>Отзывы клиентов</b> (в среднем {avg} / 5, {n} шт.)\n",
                      "en": "⭐ <b>Customer reviews</b> (average {avg} / 5, {n} total)\n"},
    "banned": {"uz": "⛔ Siz bloklangansiz.", "ru": "⛔ Вы заблокированы.", "en": "⛔ You are blocked."},
    "slow_down": {"uz": "⏳ Biroz sekinroq...", "ru": "⏳ Помедленнее...", "en": "⏳ Slow down a bit..."},
    "use_menu": {"uz": "Menyudan tanlang 👇", "ru": "Выберите в меню 👇", "en": "Use the menu 👇"},
}

STATUS = {
    "new": {"uz": "🆕 Yangi", "ru": "🆕 Новый", "en": "🆕 New"},
    "await_price": {"uz": "🕐 Narx kutilmoqda", "ru": "🕐 Ожидает цену", "en": "🕐 Awaiting price"},
    "await_pay": {"uz": "💳 To'lov kutilmoqda", "ru": "💳 Ожидает оплату", "en": "💳 Awaiting payment"},
    "checking": {"uz": "🔎 Chek tekshirilmoqda", "ru": "🔎 Проверка чека", "en": "🔎 Checking receipt"},
    "paid": {"uz": "💚 To'langan", "ru": "💚 Оплачен", "en": "💚 Paid"},
    "work": {"uz": "🛠 Bajarilmoqda", "ru": "🛠 В работе", "en": "🛠 In progress"},
    "done": {"uz": "✅ Tayyor", "ru": "✅ Готов", "en": "✅ Done"},
    "cancel": {"uz": "❌ Bekor qilingan", "ru": "❌ Отменён", "en": "❌ Cancelled"},
}

LANGS = {"uz": "🇺🇿 O'zbekcha", "ru": "🇷🇺 Русский", "en": "🇬🇧 English"}


def t(key: str, lang: str, **kw) -> str:
    d = T[key]
    s = d.get(lang) or d["uz"]
    return s.format(**kw) if kw else s


# Eski tugma nomlari (foydalanuvchida eski menyu qolgan bo'lsa ham ishlasin)
LEGACY = {
    "m_order": {"🛒 Buyurtma berish", "🛒 Сделать заказ", "🛒 Place an order"},
    "m_my": {"📦 Мои заказы"},
    "m_ref": {"🎁 Do'stni taklif qilish", "🎁 Пригласить друга", "🎁 Invite a friend"},
    "m_faq": {"❓ Savol-javob", "❓ Вопросы и ответы", "❓ FAQ"},
}


def all_langs(key: str) -> set[str]:
    """Tugma matnini barcha tillarda (filtr uchun)."""
    return set(T[key].values()) | LEGACY.get(key, set())
