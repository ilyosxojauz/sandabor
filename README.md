# SandaBor

**Sanda bor, manga kerak.** O‘zbekistonda jismoniy buyumlarni almashtirish, ijaraga berish va kerakli buyumni so‘rash uchun platforma.

Uch turdagi e’lon, moderatsiya, taklif va shaxsiy suhbatlar PostgreSQL’da saqlanadi. To‘lov tizimi ulanmagan.

## Ishga tushirish

Node.js 22.18+ va npm kerak.

```bash
npm install
npm run dev
```

PostgreSQL uchun `.env.example` asosida `.env.local` yarating, ulanish va autentifikatsiya parametrlarini sozlang hamda migratsiyalarni qo‘llang.

## Tekshiruvlar

```bash
npm run typecheck
npm run lint
npm run build
npm run db:validate
```

## Tuzilma

- `src/app` — App Router sahifalari, favicon va global uslublar.
- `src/components/layout` — sidebar, topbar, mobil navigatsiya va e’lon turi tanlash oynasi.
- `src/components/ui` — qayta ishlatiladigan interfeys elementlari.
- `src/config/navigation.ts` — yo‘llar, navigatsiya va eski havolalarni yo‘naltirish.
- `src/config/listing-types.ts` — uch turdagi e’lon yo‘llari.
- `src/types` — keyingi bosqichlar uchun domen va qidiruv turlari.
- `src/i18n` — Uzbekcha va Ruscha interfeys matnlari.
- `src/stores` — mijoz tarafidagi umumiy holat.
- `prisma` — akkaunt, sessiya va e’lonlar uchun PostgreSQL sxemasi.

## Akkaunt va ma’lumotlar bazasi holati

### Google orqali kirish

Better Auth Google authorization-code oqimi ishlatiladi. Google tugmasi kirish va `/login?mode=register` sahifalarida mavjud; kalitlar bo‘lmasa tugma o‘chiq va sabab ko‘rsatiladi. Sirlar faqat serverdagi `.env.local` yoki production secret konfiguratsiyasida saqlanadi:

```dotenv
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=GOOGLE_CLOUD_DAN_OLINGAN_CLIENT_ID
GOOGLE_CLIENT_SECRET=GOOGLE_CLOUD_DAN_OLINGAN_CLIENT_SECRET
```

Joriy mahalliy origin `http://localhost:3000`. Google Cloud → Google Auth Platform / Credentials orqali **Web application** OAuth client yarating. Authorized JavaScript origin: `http://localhost:3000`. Authorized redirect URI: **`http://localhost:3000/api/auth/callback/google`**. Consent screen va test foydalanuvchilarini sozlang. Kalitlar kiritilgach serverni qayta ishga tushiring. Port o‘zgarsa `BETTER_AUTH_URL`, origin va redirect URI’dagi port ham bir xil bo‘lishi shart; localhost bilan 127.0.0.1 ni aralashtirmang.

Production uchun alohida OAuth client ishlating. `BETTER_AUTH_URL=https://HAQIQIY_DOMEN` va `https://HAQIQIY_DOMEN/api/auth/callback/google` o‘rniga o‘zingiz boshqaradigan haqiqiy domenni qo‘ying (ikkalasida aynan bir domen). Production HTTP origin rad etiladi; HTTPS, Secure/HttpOnly/SameSite=Lax cookie, trusted-origin, state va CSRF himoyalari saqlanadi. Redirect sozlamalari [Better Auth Google qo‘llanmasiga](https://better-auth.com/docs/authentication/google) mos.

Faqat `openid email profile` so‘raladi; offline access, Gmail, Drive va Play Store ruxsatlari so‘ralmaydi. Provider qaytargan `email_verified === true` bo‘lgandagina tasdiqlangan deb olinadi; Google provider uchun tasdiqlash talab qilinadi. Parol Google’da qoladi. OAuth tokenlari Better Auth’ning shifrlash mexanizmi orqali saqlanadi. Mavjud parolli hisoblar bilan avtomatik yoki qo‘lda account linking o‘chirilgan: bir xil email bo‘lsa avvalgi kirish usulidan foydalaning. Avval Google bilan yaratilgan hisob provider identifikatori orqali qayta topiladi. Bu xatti-harakatning jonli Google va PostgreSQL integratsiyasi valid kalitlar bilan alohida tekshirilishi kerak.

Muvaffaqiyatli kirishdan keyin tekshirilgan `returnTo` orqali oldingi e’lon/amaliyotga qaytiladi; OAuth rad etilganda shu manzil saqlanib, umumiy xabar ko‘rsatiladi. Google kalitlari email provayderining o‘rnini barcha oqimlarda bosmaydi: email/parol orqali ro‘yxatdan o‘tish va parol tiklash uchun pochta xizmati hanuz kerak. `node tests/google-auth-policy.cjs` tashqi so‘rovsiz konfiguratsiya va URL siyosatini tekshiradi; haqiqiy Google loginini yoki baza sessiyasini tasdiqlamaydi.

Better Auth va PostgreSQL orqali hisob, sessiya, e’lon, taklif va xabarlar saqlanadi. Yangi va tahrirlangan e’lon moderatsiyani kutadi; faqat tasdiqlangan faol e’lon ommaviy ko‘rinadi. Demo ma’lumotlar alohida belgilangan.

Mahalliy ishga tushirish uchun `.env.local` faylida `DATABASE_URL`, `BETTER_AUTH_SECRET` va `BETTER_AUTH_URL` belgilanadi. Emailni tasdiqlash va parolni tiklash uchun `RESEND_API_KEY` va Resend’da tasdiqlangan jo‘natuvchi manziliga ega `EMAIL_FROM` kerak. Sozlanmagan holatda ro‘yxatdan o‘tish va tiklash so‘rovlariga email yuborilmaydi; interfeys buni ochiq ko‘rsatadi. Avval yaratilgan tasdiqlanmagan hisoblar kirishi mumkin, ammo e’lon yuborishi uchun emailni tasdiqlashi shart.

Ishlab chiqarishda alohida himoyalangan PostgreSQL bazasi, noyob kuchli sir, haqiqiy HTTPS ilova manzili va pochta xizmatini sozlang. Parol tiklash havolalari 15 daqiqaga, email tasdiqlash havolalari bir soatga amal qiladi; parol tiklanganda sessiyalar bekor qilinadi. Auth cheklovi PostgreSQL’da saqlanadi. Hozir IP sarlavhalariga ishonilmaydi, shuning uchun har bir yo‘l uchun barcha mijozlar umumiy limitdan foydalanadi; ishlab chiqarishda faqat ishonchli proksi o‘rnatadigan IP sarlavhasini va kirish siyosatini alohida sozlang. Proksi va server loglarida reset/verification URL query parametrlarini yozmang. Email yetkazilishining haqiqiyligini alohida tekshiring. Prisma Client build jarayonida yaratiladi.

`src/features/listings/validation.ts` yangi e’lonni serverda tekshiradi. E’lonni to‘xtatish so‘rovi tekshirilgan sessiya va egasi bilan chegaralanadi. Tekshirish: `node tests/listing-foundation.cjs`; lokal auth tekshiruvi uchun email xizmati sozlanmagan holda 3109-portdagi server bilan `node tests/auth-hardening.cjs` ishlatiladi. Eski `tests/account-persistence.cjs` tasdiqlashdan oldingi oqimga tegishli va o‘chirib qo‘yilgan; u tashqi email yubormaydi.

Mazkur ish muhiti uchun mustaqil PostgreSQL klasteri `.local-postgres/data` ichida va faqat `127.0.0.1:55432` manzilida yaratilgan; `.env.local` va klaster Git ro‘yxatiga kiritilmaydi. To‘xtagan klasterni shu PostgreSQL 16 o‘rnatmasidagi `postgres -D .local-postgres/data -p 55432 -h 127.0.0.1` bilan ishga tushiring. Boshlang‘ich migratsiya bo‘sh lokal bazaga atomik qo‘llandi. Prisma schema-engine ushbu muhitda `spawn EPERM` bergani uchun lokal bootstrap migratsiya hisobini ham qayd etdi; boshqa bazalarda standart `prisma migrate deploy` ishlatishdan oldin migratsiyani ko‘rib chiqing.

Auth cheklovlari uchun `202612290002_auth_rate_limit` migratsiyasi ham kerak. Izolyatsiyalangan lokal klasterda uni `node scripts/apply-auth-migration-local.cjs` qo‘llaydi; skript boshqa bazalarni rad etadi va mavjud sxemani o‘zgartirishdan oldin migratsiya tarixini tekshiradi. Boshqa muhitlarda migratsiyani standart Prisma vositalari orqali boshqaring. Joriy lokal sinov xizmati real email jo‘natilmaganini tekshiradi; u email provayderi sozlangan muhitda ishlashdan bosh tortadi.

## E’lonlar va moderatsiya

Lokal bazaga `node scripts/apply-listing-migration-local.cjs` migratsiyasini qo‘llang; skript faqat ajratilgan `127.0.0.1:55432/sandabor` bazasini qabul qiladi. Boshqa bazalarda migratsiya tarixini tekshirib `prisma migrate deploy` ishlating. Ruxsatli operator tasdiqlangan hisob uchun serverda `node scripts/set-moderator.cjs grant EMAIL` buyrug‘ini bajaradi; huquqni `revoke` bilan qaytarish mumkin. Moderator `/moderation` sahifasida e’lonni tasdiqlaydi yoki sabab bilan rad etadi. Foydalanuvchi o‘ziga moderator huquqini bera olmaydi.

Rasmlar faqat lokal ishlab chiqish muhitida `.local-uploads/` ichiga yoziladi; rasmlar WebP ga qayta kodlanadi va metadata olib tashlanadi. Joylanmagan rasmlar faqat egasi va moderatorga ko‘rinadi. Papka zaxiralanmaydi, serverlar orasida sinxronlanmaydi; olib tashlangan rasmlarning fayllari avtomatik tozalanmaydi. Ishlab chiqarish uchun obyekt ombori, kirish nazorati, fayl umrini boshqarish va upload adapterini sozlash va amalga oshirish zarur; production rejimida upload hozir ataylab o‘chirilgan. Tasdiqlash xatini yetkazish uchun `RESEND_API_KEY` va tasdiqlangan domendagi `EMAIL_FROM` zarur.

Mahalliy integratsiya tekshiruvi: ajratilgan bazada va 3000-portdagi ishlayotgan rivojlantirish serveri bilan `node tests/listing-lifecycle.cjs`. U vaqtinchalik test hisoblari va ma’lumotlarini yaratib, yakunda o‘chiradi; haqiqiy email yubormaydi. Haqiqiy katalog PostgreSQL orqali 12 tadan kursorli sahifalanadi; filtrlar va saralash bazada bajariladi.

## Takliflar va suhbatlar

`202612290004_offers_messages` migratsiyasi kerak. Ajratilgan lokal bazada `node scripts/apply-offers-migration-local.cjs` ishlatiladi; boshqa muhitlarda migratsiya tarixini tekshirib `prisma migrate deploy` qo‘llang. `/offers` va `/messages` faqat sessiya egasining takliflari va suhbatlarini ko‘rsatadi. Xabarlar real vaqtda yangilanmaydi; o‘qilgan holati suhbatdagi tugma bilan belgilanadi.

Qabul qilingan taklif maqsad e’lonni va tanlangan taklif buyumini to‘xtatadi; zid kutilayotgan takliflar rad etiladi. Kelishuvda ikki tomon topshirishni, ijarada esa qaytarishni ham tasdiqlaydi. Topshirishdan oldin sabab bilan bekor qilish, undan keyin moderatorga nizo ochish mumkin. Ijara shartlari kelishuvga nusxalanadi; sana bo‘yicha muddat Toshkent vaqti bilan o‘sha kun oxirida tugaydi. To‘lov, garovni saqlash va zarar qoplash kafolati mavjud emas.

`202612290005_agreements` migratsiyasi eski qabul qilingan takliflar uchun kelishuv va audit yozuvini yaratadi. Ajratilgan lokal bazada `node scripts/apply-agreements-migration-local.cjs` ishlatiladi; boshqa bazalarda migratsiya tarixini tekshirib `prisma migrate deploy` qo‘llang. Nizolar `/moderation/disputes` sahifasida ko‘riladi. Moderator qarori e’lonni ochmaydi: ijara buyumi faqat uning egasi jismonan qaytganini va tayyorligini tasdiqlagach, boshqa bandlik yoki egasining to‘xtatish qarori bo‘lmasa qayta ochiladi. Hal etilmagan nizo bo‘yicha moderator keyinchalik qayta tekshiruv ochishi mumkin.

`202612290006_disputes_notifications` migratsiyasi uchun ajratilgan lokal bazada `node scripts/apply-disputes-migration-local.cjs` ishlating; boshqa muhitlarda ko‘rib chiqilgan migratsiyani `prisma migrate deploy` bilan qo‘llang. Nizo rasmlari lokal ishlab chiqish muhitida `.private-evidence/` ichida saqlanadi va faqat nizo ishtirokchilari hamda tasdiqlangan moderatorlarga maxsus tekshiriladigan yo‘l orqali beriladi. JPEG, PNG va WebP 5 MB gacha qabul qilinib, metadata olib tashlanadi. Production rejimida yuklash o‘chiq: ishga tushirish uchun maxfiy obyekt ombori, kirish nazorati va saqlash muddatini boshqaruvchi adapter hali amalga oshirilishi kerak. Lokal fayllar avtomatik zaxiralanmaydi.

Bildirishnomalar PostgreSQL’da saqlanadi va `/notifications` sahifasida o‘qilgan deb belgilanadi. Real vaqt yangilanishi, rejalashtirilgan eslatmalar va email xabarnomalari yo‘q. Ro‘yxatdan o‘tish emaili uchun `RESEND_API_KEY` va tasdiqlangan `EMAIL_FROM` kerak. `node tests/evidence-storage.cjs` lokal dalil route funksiyalarini izolyatsiyalangan ruxsat mocklari bilan tekshiradi; `tests/agreements-integration.cjs` esa lokal bazada HTTP ruxsat va bildirishnoma sinovlarini bajaradi.

`node tests/agreements-integration.cjs` faqat ajratilgan lokal bazada va 3109-portdagi test serverida ishlaydi, vaqtinchalik test hisoblarini yaratib o‘chiradi.

`tests/offers-integration.cjs` faqat ajratilgan lokal bazada va 3109-portdagi test serveri bilan ishlaydi. Test vaqtinchalik hisoblarni bevosita bazada yaratadi, hech qanday email yubormaydi va yakunda o‘z yozuvlarini o‘chiradi.

## Joylashuv xizmatlari

Viloyat va tumanlar [Open Admin Data](https://openadmindata.org/uz/) ma’lumotlaridan olingan (CC BY 4.0). Mahalliy nusxani davriy ravishda rasmiy o‘zgarishlar bilan tekshirish va yangilash kerak. Mahalla ma’lumotlari kiritilmagan.

Joriy koordinata va xarita nuqtasini hududga aylantirish uchun `.env` faylida `LOCATION_REVERSE_URL` ni o‘zingiz boshqaradigan yoki shartnoma asosidagi Nominatim mos `/reverse` xizmatiga sozlang. Zarur bo‘lsa server tarafidagi `LOCATION_REVERSE_TOKEN` dan foydalaning. HTTPS yoki mahalliy HTTP talab qilinadi. Xizmat sozlanmasa, foydalanuvchi hududni qo‘lda tanlashi mumkin. Koordinatalar URL va brauzer xotirasiga yozilmaydi; faqat tanlangan hudud identifikatori saqlanadi. Provayderga yuborish va uning maxfiylik shartlarini ishga tushirishdan oldin baholang.

Ommaviy Nominatim xizmati avtomatik tanlanmaydi va uning manzili rad etiladi: [foydalanish shartlari](https://operations.osmfoundation.org/policies/nominatim/) ilova bo‘yicha umumiy so‘rov cheklovi, identifikatsiya va operatorning xabardor qarorini talab qiladi. Ishlab chiqarishda tanlangan provayder uchun umumiy tezlik cheklovi, monitoring va mavjudlikni ta’minlang. Xarita OpenStreetMap plitkalaridan faqat ko‘rinayotgan soha uchun foydalanadi; [plitka shartlari](https://operations.osmfoundation.org/policies/tiles/) va atributsiya amal qiladi. Demo xarita markerlari viloyat markazlarini ifodalaydi, buyumlar manzilini emas.

Asosiy yo‘llar: `/barter`, `/kerak`, `/ijara`, `/nearby`, `/categories`, `/my-listings`, `/offers`, `/matches`, `/my-rentals`, `/favorites`, `/messages`, `/notifications`, `/profile`, `/settings`, `/help`. E’lon yaratishga tayyor yo‘llar: `/create/barter`, `/create/request`, `/create/rental`.

## Katalog sahifalashi

`/api/listings` faqat tasdiqlangan egaga tegishli ACTIVE, band yoki nizoli kelishuvga ulanmagan e’lonlarni qaytaradi. Demo kolleksiya alohida qoladi. `after` / `before` kursorlari filtrlar bilan birga URL’da saqlanadi; filtr o’zgarsa sahifa boshiga qaytiladi. Saqlangan IDlar POST orqali uzatiladi, URL’ga yozilmaydi.

Saralash kaliti va ID teng qiymatlarni barqaror tartiblaydi. Birinchi sahifa vaqt chegarasi keyin yaratilgan e’lonlarni shu ko’rish davomida qo’shmaydi. Bu HTTP so’rovlari orasidagi to’liq baza snapshoti emas: mavjud e’lonning nomi, narxi, filtri yoki holati o’zgarsa natijalar o’zgarishi mumkin; yashirilgan e’lon hech qachon eski kursor sabab qaytarilmaydi.

`202612290007_catalog_indexes` va `202612290008_catalog_offer_index` migratsiyalari faol katalog uchun qisman B-tree, matn uchun GIN trigram va bandlik tekshiruvi indekslarini qo’shadi. Production operatori `pg_trgm` kengaytmasini yaratish huquqini tekshirishi kerak; oddiy CREATE INDEX yozuvlarni vaqtincha bloklashi mumkin, katta bazada texnik xizmat oynasini rejalang. Ajratilgan lokal bazada `node scripts/apply-catalog-migration-local.cjs` va `node scripts/apply-catalog-offer-migration-local.cjs`; boshqa muhitlarda tekshirilgan Prisma migratsiyalarini qo’llang.

`node tests/catalog-pagination.cjs` 3114-portdagi server va ajratilgan lokal bazada 615 ta faol test e’lonini yaratadi; ko’rinadigan 613 ta yozuvni sahifalash, filtrlar, saralash, oldinga-orqaga yurish va maxfiylikni tekshiradi. Test o’z yozuvlarini yakunda o’chiradi. Boshqa lokal port uchun `SANDABOR_TEST_BASE=http://localhost:PORT` belgilang.

## Administrator hududi

`202612300001_admin` migratsiyasini barcha ilova serverlari yangilanishidan oldin `npx prisma migrate deploy` bilan qo‘llang. Bu migratsiya mavjud yozuvlarni o‘chirmaydi. Migratsiyasiz yangi versiyada sessiya va moderatsiya so‘rovlari ishlamaydi. Zaxira va migratsiya holatini ishlab chiqarishda oldindan tekshiring.

Birinchi administratorni yaratish uchun serverdagi `SANDABOR_ADMIN_EMAIL` muhit o‘zgaruvchisini mavjud, emaili tasdiqlangan va to‘xtatilmagan hisob manziliga belgilang, so‘ng ishonchli operator `node scripts/bootstrap-admin.cjs` buyrug‘ini bajaradi. Skript faqat administrator hali yo‘q bo‘lsa ishlaydi va administratorga mavjud moderatsiya huquqini ham beradi. `DATABASE_URL` ham serverda sozlangan bo‘lishi kerak; bu amal ochiq HTTP yo‘li emas. O‘zgarish auditga yoziladi.

Administrator `/profile` orqali `/admin` hududiga kiradi. Moderatorlar mavjud `/moderation` va `/moderation/disputes` jarayonlaridan foydalanadi; ular administratorning hisob va audit sahifasiga kira olmaydi. Hisobni to‘xtatish sessiyalarni bekor qiladi va keyingi sessiya yaratishni rad etadi. Admin hisoblarini interfeysdan to‘xtatib bo‘lmaydi. Listing moderatsiyasi, nizo qarorlari va hisob holati o‘zgarishlari auditga yoziladi. `node tests/admin-permissions.cjs` izolyatsiyalangan kod darajasidagi ruxsat tekshiruvidir, real baza yoki HTTP sinovining o‘rnini bosmaydi.

## Foydalanuvchi sozlamalari

`202612300002_user_settings` migratsiyasi profil, maxfiylik, bloklangan hisoblar va bildirishnoma tanlovlarini saqlaydi. Ilova yangilanishidan oldin bazada oldingi migratsiyalar bilan birga qo‘llanadi. Ommaviy profil, telefon va hudud sukut bo‘yicha yashirin. Mavzu, til va menyu holati brauzerda saqlanadi. Kategoriya ichki filtrlari hozir mavjud e’lonlarning nomi yoki tavsifidagi kalit so‘zlardan foydalanadi.

`node tests/user-platform-db.cjs` va `node tests/user-platform-audit.cjs` faqat ajratilgan `127.0.0.1:55433/postgres` bazasi bilan ishlaydi. Ikkinchi sinov `http://localhost:3116` development serveri ham aynan shu bazaga ulanganini talab qiladi. Skriptlar vaqtinchalik hisob va e’lonlar yaratadi hamda o‘z yozuvlarini o‘chiradi.
