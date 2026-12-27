# لا ترمها

تطبيق ويب عربي للجوال (PWA): تختار الغرض اللي بترميه، ويطلع لك أفكار بخطوات مرسومة وقياسات.

المكتبة الحالية: 5 أغراض × 4 أفكار = 20 فكرة و105 خطوات. **كلها "مسودة" لين تجربها بيدك وتعتمدها.**

## التشغيل

```bash
npm install
```

```bash
npm run dev
```

يفتح على `http://localhost:3000`. بدون أي إعداد يشتغل من المكتبة المدمجة، والحفظ يكون على الجهاز. الصورة والحسابات تحتاج الإعداد التالي.

لملف واحد يفتح بدون خادم (المكتبة فقط) في `.artifacts/preview/index.html`:

```bash
npm run preview:build
```

## الإعداد

انسخ `.env.example` إلى `.env.local`. كل المتغيرات مشروحة فيه، وكل المفاتيح للخادم فقط ما عدا اللي يبدأ بـ `NEXT_PUBLIC_`.

### Supabase

1. سوّ مشروع، ثم اربطه وارفع الجداول والأفكار:

   ```bash
   npx supabase login
   ```

   ```bash
   npx supabase link --project-ref <ref>
   ```

   ```bash
   npx supabase db push --include-seed
   ```

2. **قالب البريد (ضروري):** شاشة الدخول تطلب رمز، وقالب Supabase الافتراضي يرسل رابط فقط. من Authentication ← Email Templates الصق محتوى `supabase/templates/code.html` في قالبي **Magic Link** و**Confirm signup**. وخلّ طول الرمز 6 أرقام.
3. للإطلاق اربط SMTP خاص فيك، لأن بريد Supabase التجريبي محدود.
4. ضع الرابط ومفتاح anon ومفتاح service role في متغيرات البيئة.
5. عشان تصير مدير، سجّل دخولك مرة، ثم نفّذ في SQL Editor:

   ```sql
   insert into admins select id from auth.users where email = 'بريدك';
   ```

### النشر

**رابط سريع من GitHub (المكتبة وبنك الأفكار فقط، بدون خادم):** من Settings ← Pages اختر Source = GitHub Actions، وبعدها كل تحديث للفرع الرئيسي ينشر على `https://<اسم-المستخدم>.github.io/recycal/`.

أسهل طريق Vercel: استورد المستودع من [vercel.com/new](https://vercel.com/new) واضغط Deploy. ما يحتاج أي متغير عشان تشتغل المكتبة، وتضيف متغيرات Supabase وAnthropic بعدين من إعدادات المشروع ثم تعيد النشر. الاستضافة تنشر الفرع الرئيسي، فلازم الشغل يكون مدموج فيه.

بعد النشر حط رابط الموقع في Supabase: Authentication ← URL Configuration ← Site URL.

### الذكاء الاصطناعي

على جهازك:

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

التطبيق نفسه ما يشغّل الذكاء الاصطناعي إلا إذا كان `ANTHROPIC_API_KEY` موجود في بيئة الخادم. بدونه تختفي ميزة الصورة وتبقى المكتبة كاملة.

- الحد اليومي: 10 طلبات للمستخدم، و60 لكل عنوان IP، و500 للكل. تتغير من المتغيرات.
- النتائج المتكررة تنحفظ في `ai_cache`، والصورة ما تنحفظ.
- النموذج الافتراضي يتطلب احتفاظ مزود الخدمة بالبيانات 30 يوم. هذا مكتوب في صفحة `/privacy`، فعدّلها إذا غيّرت النموذج أو المزود.
- إذا رفض النموذج طلب، يتحول تلقائيًا لنموذج بديل (`fallbacks` في `src/lib/server/ai.ts`).

## اعتماد الأفكار

من `/admin` غيّر حالة الفكرة: مسودة ← مجرّبة ← منشورة، أو مرفوضة. المرفوضة تختفي. اضغط اسم الفكرة تشوف كل خطواتها في صفحة وحدة، حتى لو مخفية عن الزوار. المسودات ظاهرة للزوار وعليها علامة، ولإخفائها: `SHOW_DRAFTS=false`.

من `/admin/new` تضيف فكرة بصياغتك، ومعها رابط المنشور اللي ألهمك. الرابط ينحفظ كمصدر فقط، والتطبيق ما يسحب منه شيء. رسوم هذه الأفكار تقريبية، ورسوم المكتبة مرسومة بمقاس حقيقي.

إذا عدّلت أفكار المكتبة في `src/data`، حدّث ملف البيانات:

```bash
npm run seed:build
```

## وين الأشياء

| المكان | وش فيه |
|---|---|
| `src/data` | الأغراض والأفكار والخطوات |
| `src/lib/scene.ts` و`src/components/Scene.tsx` | لغة الرسم. أرقام القياس تنحسب من الشكل نفسه |
| `src/lib/safety.ts` | قواعد السلامة، تنطبق على المكتبة والإدارة والذكاء الاصطناعي |
| `src/lib/sources.ts` | `SourceProvider`: روابط البحث الخارجية |
| `src/lib/server` | الذكاء الاصطناعي والحدود وقاعدة البيانات |
| `supabase` | الجداول والصلاحيات والبيانات وقالب البريد |

## الاختبارات

```bash
npm run typecheck && npm test
```

```bash
npm run test:db
```

الثاني يحتاج Postgres مثبت. واختبار المتصفح يحتاج Playwright ونسخة مبنية (`npm run build`):

```bash
npm run test:e2e library
```

`npm run test:e2e services` يحتاج Supabase محلي، والمتغيرات مكتوبة أول `scripts/e2e.mjs`.
